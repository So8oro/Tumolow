//package com.tumolow.service;
//
//import static org.mockito.ArgumentMatchers.any;
//import static org.mockito.ArgumentMatchers.eq;
//import static org.mockito.Mockito.never;
//import static org.mockito.Mockito.verify;
//import static org.mockito.Mockito.when;
//
//import com.tumolow.config.TestAsyncConfig;
//import com.tumolow.dto.ExecEvent;
//import com.tumolow.dto.ExecInfo;
//import com.tumolow.dto.QuoteEvent;
//import com.tumolow.dto.QuoteInfo;
//import com.tumolow.dto.QuoteItem;
//import com.tumolow.entity.Execution;
//import com.tumolow.entity.Order;
//import com.tumolow.entity.User;
//import com.tumolow.enums.OrderStatus;
//import com.tumolow.enums.OrderType;
//import com.tumolow.enums.PriceType;
//import com.tumolow.enums.Side;
//import com.tumolow.repository.OrderRepository;
//import com.tumolow.service.cashbalance.CashBalanceService;
//import java.time.OffsetDateTime;
//import java.util.HashMap;
//import java.util.List;
//import java.util.Map;
//import org.junit.jupiter.api.BeforeEach;
//import org.junit.jupiter.api.DisplayName;
//import org.junit.jupiter.api.Test;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.boot.test.context.SpringBootTest;
//import org.springframework.context.ApplicationEventPublisher;
//import org.springframework.context.annotation.Import;
//import org.springframework.test.context.ActiveProfiles;
//import org.springframework.test.context.bean.override.mockito.MockitoBean;
//
//@SpringBootTest
//@ActiveProfiles("test")
//@Import(TestAsyncConfig.class)
//class TradeEngineTest {
//
//    private final String TEST_USER_SUB = "test-sub-123";
//    private final String TEST_USER_NICKNAME = "testUser";
//    private final String TEST_STOCK_CODE = "005930";
//    private final Long TEST_ORDER_PRICE = 100L;
//    private final Long TEST_ORDER_QTY = 10L;
//    private final Long TEST_COMPETITION_ID = 1L;
//
//    @Autowired
//    private TradeEngine tradeEngine;
//
//    @MockitoBean
//    private OrderBookService orderBookService;
//
//    @MockitoBean
//    private OrderRepository orderRepository;
//
//    @MockitoBean
//    private ApplicationEventPublisher eventPublisher;
//
//    @MockitoBean
//    private CashBalanceService cashBalanceService;
//
//    @MockitoBean
//    private ExecutionService executionService;
//
//    private User testUser;
//    private Order limitBuyOrder;
//    private Order marketBuyOrder;
//    private Order marketSellOrder;
//
//    @BeforeEach
//    void setUp() {
//        testUser = createTestUser();
//        limitBuyOrder = createLimitBuyOrder();
//        marketBuyOrder = createMarketBuyOrder();
//        marketSellOrder = createMarketSellOrder();
//    }
//
//    private User createTestUser() {
//        return User.builder()
//                .userId(1L)
//                .sub(TEST_USER_SUB)
//                .nickname(TEST_USER_NICKNAME)
//                .build();
//    }
//
//    private Order createLimitBuyOrder() {
//        return Order.builder()
//                .orderId(1L)
//                .user(testUser)
//                .stockCode(TEST_STOCK_CODE)
//                .side(Side.BUY)
//                .orderType(OrderType.NORMAL)
//                .priceType(PriceType.LIMIT)
//                .orderPrice(TEST_ORDER_PRICE)
//                .orderQty(TEST_ORDER_QTY)
//                .competitionId(TEST_COMPETITION_ID)
//                .status(OrderStatus.PENDING)
//                .build();
//    }
//
//    private Order createMarketBuyOrder() {
//        return Order.builder()
//                .orderId(2L)
//                .user(testUser)
//                .stockCode(TEST_STOCK_CODE)
//                .side(Side.BUY)
//                .orderType(OrderType.NORMAL)
//                .priceType(PriceType.MARKET)
//                .orderPrice(0L)
//                .orderQty(5L)
//                .competitionId(TEST_COMPETITION_ID)
//                .status(OrderStatus.PENDING)
//                .build();
//    }
//
//    private Order createMarketSellOrder() {
//        return Order.builder()
//                .orderId(3L)
//                .user(testUser)
//                .stockCode(TEST_STOCK_CODE)
//                .side(Side.SELL)
//                .orderType(OrderType.NORMAL)
//                .priceType(PriceType.MARKET)
//                .orderPrice(0L)
//                .orderQty(8L)
//                .competitionId(TEST_COMPETITION_ID)
//                .status(OrderStatus.PENDING)
//                .build();
//    }
//
//    @Test
//    @DisplayName("ExecEvent 처리 - 지정가 주문 매칭")
//    void handleExecEvent() {
//        // given
//        String stockCode = TEST_STOCK_CODE;
//        Long currentPrice = 100L;
//
//        ExecInfo execInfo = ExecInfo.builder()
//                .stockCode(stockCode)
//                .price(currentPrice)
//                .high(110L)
//                .low(90L)
//                .open(95L)
//                .standard(98L)
//                .change(2L)
//                .changeRate(2.04)
//                .volume(100000L)
//                .amount(10000000L)
//                .baseTime(System.currentTimeMillis())
//                .build();
//        ExecEvent execEvent = new ExecEvent(stockCode, execInfo);
//
//        when(orderBookService.findMatchingOrdersAtPrice(stockCode, currentPrice))
//                .thenReturn(List.of(limitBuyOrder));
//
//        Execution mockExecution = createMockExecution();
//        when(executionService.saveExecution(any(Order.class), eq(currentPrice), eq(PriceType.LIMIT)))
//                .thenReturn(mockExecution);
//
//        // when
//        tradeEngine.handleExecEvent(execEvent);
//
//        // then
//        verify(orderBookService).findMatchingOrdersAtPrice(stockCode, currentPrice);
//        verify(orderRepository).save(any(Order.class));
//        verify(executionService).saveExecution(any(Order.class), eq(currentPrice), eq(PriceType.LIMIT));
//        verify(eventPublisher).publishEvent(any());
//    }
//
//    @Test
//    @DisplayName("QuoteEvent 처리 - 시장가 매수 주문 충분한 잔액")
//    void handleQuoteEvent_MarketBuyOrder_SufficientCash() {
//        // given
//        String stockCode = TEST_STOCK_CODE;
//        Long bestSellPrice = 105L;
//        Long bestBuyPrice = 110L;
//
//        QuoteEvent quoteEvent = createQuoteEvent(stockCode, bestSellPrice, bestBuyPrice);
//
//        // 시장가 매수 주문 처리
//        when(orderBookService.findMarketOrdersOnly(stockCode, true))
//                .thenReturn(List.of(marketBuyOrder));
//
//        long requiredAmount = bestSellPrice * marketBuyOrder.getOrderQty(); // 525
//        when(cashBalanceService.getCashBalance(testUser.getUserId())).thenReturn(1000L);
//        when(orderBookService.cancelOrder(stockCode, marketBuyOrder.getOrderId())).thenReturn(true);
//
//        // 지정가 주문 처리 (빈 리스트 반환)
//        when(orderBookService.findMatchingOrdersForMarketPrice(stockCode, bestSellPrice, true))
//                .thenReturn(List.of());
//        when(orderBookService.findMatchingOrdersForMarketPrice(stockCode, bestBuyPrice, false))
//                .thenReturn(List.of());
//
//        Execution mockExecution = createMockExecution();
//        when(executionService.saveExecution(any(Order.class), eq(bestSellPrice), eq(PriceType.MARKET)))
//                .thenReturn(mockExecution);
//
//        // when
//        tradeEngine.handleQuoteEvent(quoteEvent);
//
//        // then
//        verify(orderBookService).findMarketOrdersOnly(stockCode, true);
//        verify(cashBalanceService).getCashBalance(testUser.getUserId());
//        verify(orderBookService).cancelOrder(stockCode, marketBuyOrder.getOrderId());
//        verify(orderRepository).save(any(Order.class));
//        verify(executionService).saveExecution(any(Order.class), eq(bestSellPrice), eq(PriceType.MARKET));
//        verify(eventPublisher).publishEvent(any());
//        // 지정가 주문 처리도 호출되는지 확인
//        verify(orderBookService).findMatchingOrdersForMarketPrice(stockCode, bestSellPrice, true);
//    }
//
//    @Test
//    @DisplayName("QuoteEvent 처리 - 시장가 매수 주문 잔액 부족")
//    void handleQuoteEvent_MarketBuyOrder_InsufficientCash() {
//        // given
//        String stockCode = TEST_STOCK_CODE;
//        Long bestSellPrice = 105L;
//        Long bestBuyPrice = 110L;
//
//        QuoteEvent quoteEvent = createQuoteEvent(stockCode, bestSellPrice, bestBuyPrice);
//
//        // 시장가 매수 주문 처리
//        when(orderBookService.findMarketOrdersOnly(stockCode, true))
//                .thenReturn(List.of(marketBuyOrder));
//
//        when(cashBalanceService.getCashBalance(testUser.getUserId())).thenReturn(100L); // 부족한 잔액
//
//        // 지정가 주문 처리 (빈 리스트 반환)
//        when(orderBookService.findMatchingOrdersForMarketPrice(stockCode, bestSellPrice, true))
//                .thenReturn(List.of());
//        when(orderBookService.findMatchingOrdersForMarketPrice(stockCode, bestBuyPrice, false))
//                .thenReturn(List.of());
//
//        // when
//        tradeEngine.handleQuoteEvent(quoteEvent);
//
//        // then
//        verify(orderBookService).findMarketOrdersOnly(stockCode, true);
//        verify(cashBalanceService).getCashBalance(testUser.getUserId());
//        verify(orderBookService, never()).cancelOrder(any(), any());
//        verify(orderRepository, never()).save(any(Order.class));
//        verify(executionService, never()).saveExecution(any(), any(), any());
//        // 지정가 주문 처리도 호출되는지 확인
//        verify(orderBookService).findMatchingOrdersForMarketPrice(stockCode, bestSellPrice, true);
//    }
//
//    @Test
//    @DisplayName("QuoteEvent 처리 - 시장가 매도 주문")
//    void handleQuoteEvent_MarketSellOrder() {
//        // given
//        String stockCode = TEST_STOCK_CODE;
//        Long bestSellPrice = 100L;
//        Long bestBuyPrice = 95L;
//
//        QuoteEvent quoteEvent = createQuoteEvent(stockCode, bestSellPrice, bestBuyPrice);
//
//        // 시장가 매수 주문 처리 (빈 리스트 반환)
//        when(orderBookService.findMarketOrdersOnly(stockCode, true))
//                .thenReturn(List.of());
//
//        // 시장가 매도 주문 처리 - 테스트 대상
//        when(orderBookService.findMarketOrders(stockCode, false))
//                .thenReturn(List.of(marketSellOrder));
//
//        // 지정가 주문 처리 (빈 리스트 반환)
//        when(orderBookService.findMatchingOrdersForMarketPrice(stockCode, bestSellPrice, true))
//                .thenReturn(List.of());
//        when(orderBookService.findMatchingOrdersForMarketPrice(stockCode, bestBuyPrice, false))
//                .thenReturn(List.of());
//
//        Execution mockExecution = createMockExecution();
//        when(executionService.saveExecution(any(Order.class), eq(bestBuyPrice), eq(PriceType.MARKET)))
//                .thenReturn(mockExecution);
//
//        // when
//        tradeEngine.handleQuoteEvent(quoteEvent);
//
//        // then
//        verify(orderBookService).findMarketOrdersOnly(stockCode, true); // 시장가 매수 처리 확인
//        verify(orderBookService).findMarketOrders(stockCode, false); // 시장가 매도 처리 확인
//        verify(orderRepository).save(any(Order.class));
//        verify(executionService).saveExecution(any(Order.class), eq(bestBuyPrice), eq(PriceType.MARKET));
//        verify(eventPublisher).publishEvent(any());
//        // 지정가 주문 처리도 호출되는지 확인
//        verify(orderBookService).findMatchingOrdersForMarketPrice(stockCode, bestBuyPrice, false);
//    }
//
//    @Test
//    @DisplayName("QuoteEvent 처리 - 지정가 매수 주문 호가 기반 체결")
//    void handleQuoteEvent_LimitBuyOrder() {
//        // given
//        String stockCode = TEST_STOCK_CODE;
//        Long bestSellPrice = 95L; // 지정가(100L)보다 낮은 매도 호가
//
//        QuoteEvent quoteEvent = createQuoteEvent(stockCode, bestSellPrice, 110L);
//
//        // TradeEngine은 먼저 시장가 주문을 처리한 후 지정가 주문을 처리함
//        // 시장가 매수 주문 처리 (없는 경우 빈 리스트 반환) - bestSellPrice가 null이 아닐 때만 호출됨
//        when(orderBookService.findMarketOrdersOnly(stockCode, true))
//                .thenReturn(List.of()); // 시장가 매수 주문 없음
//
//        // 시장가 매도 주문 처리도 추가 (bestBuyPrice가 null이 아닐 때 호출됨)
//        when(orderBookService.findMarketOrders(stockCode, false))
//                .thenReturn(List.of()); // 시장가 매도 주문 없음
//
//        // 지정가 매수 주문 처리 - 테스트 대상
//        when(orderBookService.findMatchingOrdersForMarketPrice(stockCode, bestSellPrice, true))
//                .thenReturn(List.of(limitBuyOrder));
//
//        // 지정가 매도 주문 처리도 추가 (완전한 플로우를 위해)
//        when(orderBookService.findMatchingOrdersForMarketPrice(stockCode, 110L, false))
//                .thenReturn(List.of());
//
//        Execution mockExecution = createMockExecution();
//        when(executionService.saveExecution(any(Order.class), eq(bestSellPrice), eq(PriceType.LIMIT)))
//                .thenReturn(mockExecution);
//
//        // when
//        tradeEngine.handleQuoteEvent(quoteEvent);
//
//        // then
//        verify(orderBookService).findMarketOrdersOnly(stockCode, true); // 시장가 매수 처리 확인
//        verify(orderBookService).findMarketOrders(stockCode, false); // 시장가 매도 처리 확인
//        verify(orderBookService).findMatchingOrdersForMarketPrice(stockCode, bestSellPrice, true);
//        verify(orderBookService).findMatchingOrdersForMarketPrice(stockCode, 110L, false);
//        verify(orderRepository).save(any(Order.class));
//        verify(executionService).saveExecution(any(Order.class), eq(bestSellPrice), eq(PriceType.LIMIT));
//        verify(eventPublisher).publishEvent(any());
//    }
//
//    private QuoteEvent createQuoteEvent(String stockCode, Long sellPrice, Long buyPrice) {
//        Map<String, QuoteItem> askQuotes = new HashMap<>();
//        askQuotes.put("1", new QuoteItem(sellPrice, 100L, 0L)); // 매도 호가 (price, qty, delta)
//
//        Map<String, QuoteItem> buyQuotes = new HashMap<>();
//        buyQuotes.put("1", new QuoteItem(buyPrice, 100L, 0L)); // 매수 호가 (price, qty, delta)
//
//        QuoteInfo quoteInfo = new QuoteInfo(
//                stockCode,
//                System.currentTimeMillis(),
//                askQuotes,
//                buyQuotes
//        );
//
//        return new QuoteEvent(stockCode, quoteInfo);
//    }
//
//    private Execution createMockExecution() {
//        return Execution.builder()
//                .execId(1L)
//                .orderId(1L)
//                .userId(testUser.getUserId())
//                .stockCode(TEST_STOCK_CODE)
//                .execPrice(100L)
//                .execQty(10L)
//                .execTotPrice(1000L)
//                .priceType(PriceType.LIMIT)
//                .competitionId(1L)
//                .execTime(OffsetDateTime.now())
//                .build();
//    }
//}