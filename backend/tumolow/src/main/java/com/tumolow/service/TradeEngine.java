package com.tumolow.service;

import com.tumolow.dto.ExecEvent;
import com.tumolow.dto.QuoteEvent;
import com.tumolow.dto.QuoteInfo;
import com.tumolow.dto.QuoteItem;
import com.tumolow.dto.TradeEvent;
import com.tumolow.entity.Execution;
import com.tumolow.entity.Order;
import com.tumolow.enums.OrderStatus;
import com.tumolow.enums.PriceType;
import com.tumolow.enums.Side;
import com.tumolow.repository.OrderRepository;
import com.tumolow.service.cashbalance.CashBalanceService;
import com.tumolow.service.myholdings.MyHoldingsService;
import java.time.DayOfWeek;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class TradeEngine {

    private final OrderBookService orderBookService;
    private final OrderRepository orderRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final CashBalanceService cashBalanceService;
    private final ExecutionService executionService;
    private final MyHoldingsService myHoldingsService;
    private final SellableQuantityService sellableQuantityService;

    private boolean isWithinTradingHours() {
        ZonedDateTime seoulTime = ZonedDateTime.now(ZoneId.of("Asia/Seoul"));
        LocalTime currentTime = seoulTime.toLocalTime();
        DayOfWeek currentDay = seoulTime.getDayOfWeek();
        LocalTime tradingStart = LocalTime.of(9, 0);
        LocalTime tradingEnd = LocalTime.of(15, 20);

        if (currentDay == DayOfWeek.SATURDAY || currentDay == DayOfWeek.SUNDAY) {
            return false;
        }

        return !currentTime.isBefore(tradingStart) && currentTime.isBefore(tradingEnd);
    }

    // 실시간 체결이 이루어졌을 떄
    @EventListener
    @Async("tradeExecutor")
    @Transactional
    public void handleExecEvent(ExecEvent event) {
        if (!isWithinTradingHours()) {
            log.debug("ExecEvent ignored - outside trading hours (09:00-15:20 KST)");
            return;
        }

        String stockCode = event.getStockCode();
        Long currentPrice = event.getExecInfo().getPrice();

        log.debug("Processing ExecEvent for {}: price {}", stockCode, currentPrice);

        try {
            // 현재가와 동일한 지정가 주문들 매칭
            List<Order> matchedOrders = orderBookService.findMatchingOrdersAtPrice(stockCode, currentPrice);

            for (Order order : matchedOrders) {
                if (order.getPriceType() == PriceType.LIMIT) {
                    executeOrder(order, currentPrice, PriceType.LIMIT);
                }
            }

            log.debug("ExecEvent processed: {} orders matched at price {} for {}",
                    matchedOrders.size(), currentPrice, stockCode);

        } catch (Exception e) {
            log.error("Error processing ExecEvent for {}", stockCode, e);
        }
    }

    // 실시간 호가가 들어올 때
    @EventListener
    @Async("tradeExecutor")
    @Transactional
    public void handleQuoteEvent(QuoteEvent event) {
        if (!isWithinTradingHours()) {
            log.debug("QuoteEvent ignored - outside trading hours (09:00-15:20 KST)");
            return;
        }

        String stockCode = event.getStockCode();
        QuoteInfo quoteInfo = event.getQuoteInfo();

        log.debug("Processing QuoteEvent for {}", stockCode);

        try {
            processMarketOrders(stockCode, quoteInfo);
            processLimitOrdersWithQuote(stockCode, quoteInfo);

        } catch (Exception e) {
            log.error("Error processing QuoteEvent for {}", stockCode, e);
        }
    }

    /**
     * 시장가 주문 처리
     */
    private void processMarketOrders(String stockCode, QuoteInfo quoteInfo) {
        Long bestBuyPrice = getBestBuyPriceFromQuote(quoteInfo);  // 최고 매수 호가
        Long bestSellPrice = getBestSellPriceFromQuote(quoteInfo); // 최저 매도 호가

        if (bestSellPrice != null) {
            // 매수 시장가 주문들 조회만 (주문북에서 제거하지 않음)
            List<Order> buyMarketOrders = orderBookService.findMarketOrdersOnly(stockCode, true);

            for (Order order : buyMarketOrders) {
                // 시장가 매수 주문: 예수금 확인 후 체결 가능한 것만 처리
                if (order.getPriceType() == PriceType.MARKET) {
                    long requiredAmount = bestSellPrice * order.getOrderQty();
                    long currentCash = cashBalanceService.getCashBalance(order.getUser().getUserId());

                    if (currentCash >= requiredAmount) {
                        // 체결 가능한 주문만 주문북에서 제거하고 체결
                        boolean removed = orderBookService.cancelOrder(stockCode, order.getOrderId());
                        if (removed) {
                            executeOrder(order, bestSellPrice, PriceType.MARKET);
                            log.info("Market BUY order executed: {} shares at {}", order.getOrderQty(), bestSellPrice);
                        }
                    } else {
                        log.debug(
                                "Insufficient cash for market BUY order {}: required {}, available {} - keeping in book",
                                order.getOrderId(), requiredAmount, currentCash);
                        // 자금 부족한 주문은 주문북에 그대로 유지 (제거하지 않음)
                    }
                }
            }
        }

        if (bestBuyPrice != null) {
            // 매도 시장가 주문들 조회
            List<Order> sellMarketOrders = orderBookService.findMarketOrders(stockCode, false);

            for (Order order : sellMarketOrders) {
                if (order.getPriceType() == PriceType.MARKET) {
                    executeOrder(order, bestBuyPrice, PriceType.MARKET);
                    log.info("Market SELL order executed: {} shares at {}", order.getOrderQty(), bestBuyPrice);
                }
            }
        }
    }

    /**
     * 지정가 주문의 호가 기반 체결 처리
     */
    private void processLimitOrdersWithQuote(String stockCode, QuoteInfo quoteInfo) {
        Long bestBuyPrice = getBestBuyPriceFromQuote(quoteInfo);
        Long bestSellPrice = getBestSellPriceFromQuote(quoteInfo);

        if (bestSellPrice != null) {
            // 매수 지정가가 최저 매도호가 이상인 모든 주문 체결 (더 유리한 조건 포함)
            List<Order> buyLimitOrders = orderBookService.findBuyOrdersAbovePrice(stockCode, bestSellPrice);

            for (Order order : buyLimitOrders) {
                if (order.getPriceType() == PriceType.LIMIT) {
                    long oldOrderAmount = order.getOrderPrice() * order.getOrderQty();
                    long newOrderAmount = bestSellPrice * order.getOrderQty();

                    cashBalanceService.updateCashBalance(order.getUser().getUserId(),
                            cashBalanceService.getCashBalance(order.getUser().getUserId()) + oldOrderAmount
                                    - newOrderAmount);
//
//                    log.info("Cash balance adjusted for best buy: old amount {}, new amount {}",
//                            oldOrderAmount, newOrderAmount);

                    executeOrder(order, bestSellPrice, PriceType.LIMIT);
                    log.info("BUY limit order executed: {} shares at {} (order price: {})",
                            order.getOrderQty(), bestSellPrice, order.getOrderPrice());
                }
            }
        }

        if (bestBuyPrice != null) {
            // 매도 지정가가 최고 매수호가 이하인 모든 주문 체결 (더 유리한 조건 포함)
            List<Order> sellLimitOrders = orderBookService.findSellOrdersBelowPrice(stockCode, bestBuyPrice);

            for (Order order : sellLimitOrders) {
                if (order.getPriceType() == PriceType.LIMIT) {

//                    long oldOrderAmount = order.getOrderPrice() * order.getOrderQty();
//                    long newOrderAmount = bestBuyPrice * order.getOrderQty();
//
//                    cashBalanceService.updateCashBalance(order.getUser().getUserId(),
//                            cashBalanceService.getCashBalance(order.getUser().getUserId()) + oldOrderAmount
//                                    - newOrderAmount);
//
//                    log.info("Cash balance adjusted for best sell : old amount {}, new amount {}",
//                            oldOrderAmount, newOrderAmount);

                    executeOrder(order, bestBuyPrice, PriceType.LIMIT);
                    log.info("SELL limit order executed: {} shares at {} (order price: {})",
                            order.getOrderQty(), bestBuyPrice, order.getOrderPrice());
                }
            }
        }
    }

    /**
     * 주문 체결 실행
     */
    private void executeOrder(Order order, Long execPrice, PriceType priceType) {
        try {
            // 예수금 처리
            handleCashBalance(order, execPrice);

            // 주문 상태를 FILLED로 변경
            Order updatedOrder = Order.builder()
                    .orderId(order.getOrderId())
                    .user(order.getUser())
                    .stockCode(order.getStockCode())
                    .side(order.getSide())
                    .orderType(order.getOrderType())
                    .priceType(order.getPriceType())
                    .orderPrice(order.getOrderPrice())
                    .orderQty(order.getOrderQty())
                    .competitionId(order.getCompetitionId())
                    .status(OrderStatus.FILLED)
                    .isDeleted(order.getIsDeleted())
                    .createdAt(order.getCreatedAt())
                    .updatedAt(order.getUpdatedAt())
                    .build();

            orderRepository.save(updatedOrder);

            // 체결 내역 DB 저장
            Execution savedExecution = executionService.saveExecution(order, execPrice, priceType);

            // 보유 종목 업데이트
            boolean isBuy = (order.getSide() == Side.BUY);
            myHoldingsService.updateHoldingFromExecution(
                    order.getUser().getUserId(),
                    order.getStockCode(),
                    order.getOrderQty(),
                    execPrice,
                    isBuy
            );

            // 매수 체결 시 매도 가능 수량 증가
            if (isBuy) {
                sellableQuantityService.addSellableQuantity(
                        order.getUser().getUserId(),
                        order.getStockCode(),
                        order.getOrderQty()
                );
                log.debug("Added {} sellable quantity for user {} stock {} after buy execution",
                        order.getOrderQty(), order.getUser().getUserId(), order.getStockCode());
            }

            // 체결 이벤트 발행 (확장된 정보 포함)
            TradeEvent tradeEvent = new TradeEvent(
                    updatedOrder.toDto(),
                    execPrice,
                    priceType,
                    savedExecution.getExecId(),
                    order.getOrderId(),
                    order.getStockCode(),
                    order.getOrderQty(),
                    savedExecution.getExecTotPrice(),
                    savedExecution.getExecTime()
            );
            eventPublisher.publishEvent(tradeEvent);

            log.info("Order executed: {} {} {}@{} -> executed at {} (User: {}, ExecId: {})",
                    order.getStockCode(), order.getSide(), order.getOrderQty(),
                    order.getOrderPrice(), execPrice, order.getUser().getUserId(),
                    savedExecution.getExecId());

        } catch (Exception e) {
            log.error("Failed to execute order {}", order.getOrderId(), e);
        }
    }

    /**
     * 호가 정보에서 최고 매수 호가 추출
     */
    private Long getBestBuyPriceFromQuote(QuoteInfo quoteInfo) {
        Map<String, QuoteItem> buyQuotes = quoteInfo.getBuy();
        if (buyQuotes == null || buyQuotes.isEmpty()) {
            return null;
        }

        // buy1이 최고 매수 호가
        QuoteItem bestBuy = buyQuotes.get("1");
        return bestBuy != null ? bestBuy.getPrice() : null;
    }

    /**
     * 호가 정보에서 최저 매도 호가 추출
     */
    private Long getBestSellPriceFromQuote(QuoteInfo quoteInfo) {
        Map<String, QuoteItem> askQuotes = quoteInfo.getAsk();
        if (askQuotes == null || askQuotes.isEmpty()) {
            return null;
        }

        // ask1이 최저 매도 호가
        QuoteItem bestAsk = askQuotes.get("1");
        return bestAsk != null ? bestAsk.getPrice() : null;
    }

    /**
     * 체결 시 예수금 처리
     */
    private void handleCashBalance(Order order, Long execPrice) {
        Long userId = order.getUser().getUserId();
        long execAmount = execPrice * order.getOrderQty();

        if (order.getSide() == Side.BUY) {
            // 매수 주문 체결 시
            if (order.getPriceType() == PriceType.MARKET) {
                // 시장가 매수: 체결 시 예수금 차감
                cashBalanceService.updateCashBalance(userId,
                        cashBalanceService.getCashBalance(userId) - execAmount);
                log.info("Market BUY execution: should deduct {} from user {}", execAmount, userId);
            }
            // 지정가 매수: 주문 생성 시 이미 차감됨 (추가 처리 불필요)
        } else {
            // 매도 주문 체결 시: 지정가/시장가 모두 예수금 증가
            cashBalanceService.updateCashBalance(userId,
                    cashBalanceService.getCashBalance(userId) + execAmount);
            log.info("SELL execution: should add {} to user {}", execAmount, userId);
        }
    }
}