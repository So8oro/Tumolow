package com.tumolow.service;

import static com.tumolow.constants.StockSymbols.ALL_SYMBOLS;

import com.tumolow.dto.OrderDto;
import com.tumolow.entity.Execution;
import com.tumolow.entity.Order;
import com.tumolow.entity.User;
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
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {
    private final OrderRepository orderRepository;
    private final UserService userService;
    private final CashBalanceService cashBalanceService;
    private final OrderBookService orderBookService;
    private final MyHoldingsService myHoldingsService;
    private final ExecutionService executionService;
    private final SellableQuantityService sellableQuantityService;

    private void validateTradingHours() {
        ZonedDateTime seoulTime = ZonedDateTime.now(ZoneId.of("Asia/Seoul"));
        LocalTime currentTime = seoulTime.toLocalTime();
        DayOfWeek currentDay = seoulTime.getDayOfWeek();
        LocalTime tradingStart = LocalTime.of(9, 0);
        LocalTime tradingEnd = LocalTime.of(15, 20);

        if (currentDay == DayOfWeek.SATURDAY || currentDay == DayOfWeek.SUNDAY) {
            throw new IllegalArgumentException("Trading is only allowed on weekdays (Monday to Friday)");
        }

        if (currentTime.isBefore(tradingStart) || currentTime.isAfter(tradingEnd) || currentTime.equals(tradingEnd)) {
            throw new IllegalArgumentException("Trading is only allowed between 09:00 and 15:20 KST");
        }
    }

    @Override
    public OrderDto createOrder(Long userId, OrderDto newOrder) {
        validateTradingHours();

        String newStockCode = newOrder.getStockCode();
        long newOrderPrice = newOrder.getOrderPrice();
        long newOrderQty = newOrder.getOrderQty();

        // 입력 검증
        if (!ALL_SYMBOLS.contains(newStockCode)
                || (newOrder.getPriceType() == PriceType.LIMIT && newOrderPrice <= 0)
                || newOrderQty <= 0) {
            throw new IllegalArgumentException("Invalid Order");
        }

        // 매도 주문인 경우 매도 가능 수량 확인 및 차감
        if (newOrder.getSide() == Side.SELL) {
            boolean success = sellableQuantityService.reduceSellableQuantity(userId, newStockCode, newOrderQty);
            if (!success) {
                throw new IllegalArgumentException("Insufficient sellable quantity");
            }
        }

        // 지정가 매수 주문인 경우에만 예수금 확인 및 차감
        if (newOrder.getSide() == Side.BUY && newOrder.getPriceType() == PriceType.LIMIT) {
            long orderTotalPrice = newOrderPrice * newOrderQty;
            long currentCash = cashBalanceService.getCashBalance(userId);

            if (currentCash < orderTotalPrice) {
                throw new IllegalArgumentException("Not enough cash");
            }

            cashBalanceService.updateCashBalance(userId, currentCash - orderTotalPrice);
        }

        if (newOrder.getPriceType() == PriceType.MARKET) {
            newOrder.setOrderPrice(Long.MAX_VALUE);
        }

        User user = userService.findById(userId);
        Order order = newOrder.toEntity(user);

        Order createdOrder = orderRepository.save(order);

        // 모든 주문을 주문북에 추가 (시장가, 지정가 모두)
        orderBookService.addOrder(createdOrder);

        if (createdOrder.getPriceType() == PriceType.MARKET) {
            log.info("Market order added to book: {}", createdOrder.getOrderId());
        } else {
            log.info("Limit order added to book: {}", createdOrder.getOrderId());
        }

        return createdOrder.toDto();
    }

    @Override
    public OrderDto updateOrder(Long userId, Long orderId, Long newPrice, Long newQty) {
        validateTradingHours();

        if (newPrice <= 0 || newQty <= 0) {
            throw new IllegalArgumentException("Invalid Order");
        }

        User user = userService.findById(userId);
        Order existingOrder = orderRepository.findByUserUserIdAndOrderIdAndIsDeletedFalse(userId, orderId)
                .orElseThrow(() -> new IllegalArgumentException("No such Order"));

        // 사전 검증: PENDING 상태가 아닌 주문은 수정 불가
        if (existingOrder.getStatus() != OrderStatus.PENDING) {
            throw new IllegalArgumentException("Cannot modify non-pending order");
        }

        // 사전 검증: 시장가 주문은 정정 불가
        if (existingOrder.getPriceType() == PriceType.MARKET) {
            throw new IllegalArgumentException("Cannot modify market order");
        }

        // 사전 검증: 예수금 확인 (매수 지정가 주문만)
        if (existingOrder.getSide() == Side.BUY && existingOrder.getPriceType() == PriceType.LIMIT) {
            long oldOrderAmount = existingOrder.getOrderPrice() * existingOrder.getOrderQty();
            long newOrderAmount = newPrice * newQty;
            long currentCash = cashBalanceService.getCashBalance(userId);

            // 현재 예수금 + 기존 주문 환불액이 새 주문 금액보다 적으면 실패
            if (currentCash + oldOrderAmount < newOrderAmount) {
                throw new IllegalArgumentException("Not enough cash");
            }

            log.debug("Cash validation passed: current {} + refund {} >= required {}",
                    currentCash, oldOrderAmount, newOrderAmount);
        }

        // 사전 검증: 매도 가능 수량 확인 (매도 주문만)
        if (existingOrder.getSide() == Side.SELL) {
            long oldOrderQty = existingOrder.getOrderQty();
            long qtyDifference = newQty - oldOrderQty;

            // 수량이 증가하는 경우 매도 가능 수량 확인
            if (qtyDifference > 0) {
                long currentSellableQty = sellableQuantityService.getSellableQuantity(userId,
                        existingOrder.getStockCode());
                // 현재 매도 가능 수량 + 기존 주문 수량이 새 주문 수량보다 적으면 실패
                if (currentSellableQty + oldOrderQty < newQty) {
                    throw new IllegalArgumentException("Insufficient sellable quantity for order update");
                }
            }

            log.debug("Sellable quantity validation passed: updating sell order from {} to {}", oldOrderQty, newQty);
        }

        // 모든 검증 통과 후 OrderBook에서 제거
        boolean removedFromBook = orderBookService.cancelOrder(existingOrder.getStockCode(), orderId);
        if (!removedFromBook) {
            log.warn("Order {} not found in OrderBook, but proceeding with update", orderId);
        }

        // 예수금 처리 (매수 지정가 주문만)
        if (existingOrder.getSide() == Side.BUY && existingOrder.getPriceType() == PriceType.LIMIT) {
            long oldOrderAmount = existingOrder.getOrderPrice() * existingOrder.getOrderQty();
            long newOrderAmount = newPrice * newQty;

            cashBalanceService.updateCashBalance(userId,
                    cashBalanceService.getCashBalance(userId) + oldOrderAmount - newOrderAmount);

            log.info("Cash balance adjusted for order update: old amount {}, new amount {}",
                    oldOrderAmount, newOrderAmount);
        }

        // 매도 가능 수량 처리 (매도 주문만)
        if (existingOrder.getSide() == Side.SELL) {
            long oldOrderQty = existingOrder.getOrderQty();
            long qtyDifference = newQty - oldOrderQty;

            // 기존 주문 수량 복구
            sellableQuantityService.addSellableQuantity(userId, existingOrder.getStockCode(), oldOrderQty);

            // 새 주문 수량 차감
            boolean success = sellableQuantityService.reduceSellableQuantity(userId, existingOrder.getStockCode(),
                    newQty);
            if (!success) {
                // 실패 시 복구했던 수량 다시 차감 (롤백)
                sellableQuantityService.reduceSellableQuantity(userId, existingOrder.getStockCode(), oldOrderQty);
                throw new IllegalArgumentException("Failed to adjust sellable quantity for order update");
            }

            log.info("Sellable quantity adjusted for order update: old qty {}, new qty {}",
                    oldOrderQty, newQty);
        }

        // 기존 주문을 삭제로 표시
        existingOrder.delete();
        orderRepository.save(existingOrder);

        // 새 주문 생성
        OrderDto newOrderDto = existingOrder.toDto();
        newOrderDto.setOrderPrice(newPrice);
        newOrderDto.setOrderQty(newQty);
        Order newOrder = orderRepository.save(newOrderDto.toEntity(user));

        // 새 주문을 OrderBook에 추가
        orderBookService.addOrder(newOrder);

        log.info("Order updated: {} -> price {} qty {} (User: {})",
                orderId, newPrice, newQty, userId);

        return newOrder.toDto();
    }

    @Override
    public OrderDto getOrder(Long userId, Long orderId) {
        Order existingOrder = orderRepository.findByUserUserIdAndOrderIdAndIsDeletedFalse(userId, orderId)
                .orElseThrow(() -> new IllegalArgumentException("No such Order"));

        OrderDto orderDto = existingOrder.toDto();
        enrichOrderDtoWithExecutionInfo(orderDto);
        return orderDto;
    }

    @Override
    public List<OrderDto> getOrder(Long userId, String stockCode) {
        List<Order> existingOrder = orderRepository.findByUserUserIdAndStockCodeAndIsDeletedFalseOrderByOrderIdDesc(
                userId, stockCode);
        List<OrderDto> orderDtos = existingOrder.stream().map(Order::toDto).collect(Collectors.toList());
        enrichOrderDtosWithExecutionInfo(orderDtos);
        return orderDtos;
    }

    @Override
    public List<OrderDto> getAllOrders(Long userId) {
        List<Order> existingOrder = orderRepository.findByUserUserIdAndIsDeletedFalseOrderByOrderIdDesc(userId);
        List<OrderDto> orderDtos = existingOrder.stream().map(Order::toDto).collect(Collectors.toList());
        enrichOrderDtosWithExecutionInfo(orderDtos);
        return orderDtos;
    }

    @Override
    public OrderDto deleteOrder(Long userId, Long orderId) {
        validateTradingHours();

        Order existingOrder = orderRepository.findByUserUserIdAndOrderIdAndIsDeletedFalse(userId, orderId)
                .orElseThrow(() -> new IllegalArgumentException("No such Order"));

        // 주문북에서 제거 (PENDING 상태인 경우에만)
        if (existingOrder.getStatus() == OrderStatus.PENDING) {
            boolean removedFromBook = orderBookService.cancelOrder(existingOrder.getStockCode(), orderId);
            log.debug("Order {} removed from book: {}", orderId, removedFromBook);

            // 매수 주문인 경우 예수금 환불 (지정가만)
            if (existingOrder.getSide() == Side.BUY && existingOrder.getPriceType() == PriceType.LIMIT) {
                long refundAmount = existingOrder.getOrderPrice() * existingOrder.getOrderQty();
                cashBalanceService.updateCashBalance(userId,
                        cashBalanceService.getCashBalance(userId) + refundAmount);
                log.info("Should refund {} to user {} for cancelled order {}", refundAmount, userId, orderId);
            }

            // 매도 주문인 경우 매도 가능 수량 복구
            if (existingOrder.getSide() == Side.SELL) {
                sellableQuantityService.addSellableQuantity(userId, existingOrder.getStockCode(),
                        existingOrder.getOrderQty());
                log.info("Restored {} sellable quantity to user {} for cancelled sell order {}",
                        existingOrder.getOrderQty(), userId, orderId);
            }
        }

        existingOrder.delete();
        Order deletedOrder = orderRepository.save(existingOrder);

        return deletedOrder.toDto();
    }

    private OrderDto deletePendingOrder(Long userId, Long orderId) {
        Order existingOrder = orderRepository.findByUserUserIdAndOrderIdAndIsDeletedFalse(userId, orderId)
                .orElseThrow(() -> new IllegalArgumentException("No such Order"));

        // 주문북에서 제거 (PENDING 상태인 경우에만)
        if (existingOrder.getStatus() == OrderStatus.PENDING) {
            boolean removedFromBook = orderBookService.cancelOrder(existingOrder.getStockCode(), orderId);
            log.debug("Order {} removed from book: {}", orderId, removedFromBook);

            // 매수 주문인 경우 예수금 환불 (지정가만)
            if (existingOrder.getSide() == Side.BUY && existingOrder.getPriceType() == PriceType.LIMIT) {
                long refundAmount = existingOrder.getOrderPrice() * existingOrder.getOrderQty();
                cashBalanceService.updateCashBalance(userId,
                        cashBalanceService.getCashBalance(userId) + refundAmount);
                log.info("Should refund {} to user {} for cancelled order {}", refundAmount, userId, orderId);
            }

            // 매도 주문인 경우 매도 가능 수량 복구
            if (existingOrder.getSide() == Side.SELL) {
                sellableQuantityService.addSellableQuantity(userId, existingOrder.getStockCode(),
                        existingOrder.getOrderQty());
                log.info("Restored {} sellable quantity to user {} for cancelled sell order {}",
                        existingOrder.getOrderQty(), userId, orderId);
            }
        }

        existingOrder.delete();
        Order deletedOrder = orderRepository.save(existingOrder);

        return deletedOrder.toDto();
    }

    @Scheduled(cron = "0 30 15 * * *", zone = "Asia/Seoul")
    @Transactional
    public void clearAllPendingOrdersAtMarketClose() {
        log.info("Starting market close: clearing all pending orders at 15:30 KST");

        try {
            List<Order> pendingOrders = orderRepository.findByStatusAndIsDeletedFalse(OrderStatus.PENDING);
            log.info("Found {} pending orders to clear", pendingOrders.size());

            int successCount = 0;
            int errorCount = 0;

            for (Order order : pendingOrders) {
                try {
                    Long userId = order.getUser().getUserId();
                    Long orderId = order.getOrderId();

                    deletePendingOrder(userId, orderId);
                    successCount++;

                    log.debug("Cleared pending order: {} (User: {})", orderId, userId);
                } catch (Exception e) {
                    errorCount++;
                    log.error("Failed to clear pending order: {} (User: {})",
                            order.getOrderId(), order.getUser().getUserId(), e);
                }
            }

            log.info("Market close completed: {} orders cleared successfully, {} errors",
                    successCount, errorCount);

        } catch (Exception e) {
            log.error("Error during market close pending orders cleanup", e);
        }
    }

    /**
     * 단일 OrderDto에 체결 정보 추가
     */
    private void enrichOrderDtoWithExecutionInfo(OrderDto orderDto) {
        if (orderDto.getStatus() == OrderStatus.FILLED) {
            List<Execution> executions = executionService.getOrderExecutions(orderDto.getOrderId());
            if (!executions.isEmpty()) {
                Execution execution = executions.get(0); // 가장 최근 체결 정보
                orderDto.setExecPrice(execution.getExecPrice());
                orderDto.setExecQty(execution.getExecQty());
                orderDto.setExecTotPrice(execution.getExecTotPrice());
                orderDto.setExecTime(execution.getExecTime().toEpochSecond() * 1000); // 밀리초로 변환
            }
        }
    }

    /**
     * 여러 OrderDto에 체결 정보 추가 (배치 최적화)
     */
    private void enrichOrderDtosWithExecutionInfo(List<OrderDto> orderDtos) {
        // FILLED 상태인 주문들의 ID만 추출
        List<Long> filledOrderIds = orderDtos.stream()
                .filter(order -> order.getStatus() == OrderStatus.FILLED)
                .map(OrderDto::getOrderId)
                .collect(Collectors.toList());

        if (filledOrderIds.isEmpty()) {
            return;
        }

        // 배치로 체결 정보 조회
        List<Execution> executions = executionService.getExecutionsByOrderIds(filledOrderIds);

        // 주문 ID별로 체결 정보 그룹화
        Map<Long, Execution> executionMap = executions.stream()
                .collect(Collectors.toMap(
                        Execution::getOrderId,
                        execution -> execution,
                        (existing, replacement) -> existing // 중복시 첫 번째(최신) 것 사용
                ));

        // OrderDto에 체결 정보 설정
        orderDtos.forEach(orderDto -> {
            if (orderDto.getStatus() == OrderStatus.FILLED) {
                Execution execution = executionMap.get(orderDto.getOrderId());
                if (execution != null) {
                    orderDto.setExecPrice(execution.getExecPrice());
                    orderDto.setExecQty(execution.getExecQty());
                    orderDto.setExecTotPrice(execution.getExecTotPrice());
                    orderDto.setExecTime(execution.getExecTime().toEpochSecond() * 1000); // 밀리초로 변환
                }
            }
        });
    }
}
