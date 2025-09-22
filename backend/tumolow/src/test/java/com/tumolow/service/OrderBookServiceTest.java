package com.tumolow.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.tumolow.component.OrderBook;
import com.tumolow.entity.Order;
import com.tumolow.entity.User;
import com.tumolow.enums.OrderStatus;
import com.tumolow.enums.OrderType;
import com.tumolow.enums.PriceType;
import com.tumolow.enums.Side;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class OrderBookServiceTest {

    private final String TEST_USER_SUB = "test-sub-123";
    private final String TEST_USER_NICKNAME = "testUser";
    private final String TEST_STOCK_CODE = "005930";
    private final Long TEST_ORDER_PRICE = 100L;
    private final Long TEST_ORDER_QTY = 10L;
    private final Long TEST_COMPETITION_ID = 1L;

    @InjectMocks
    private OrderBookService orderBookService;

    @Mock
    private OrderBook mockOrderBook;

    private Map<String, OrderBook> orderBooks;
    private User testUser;
    private Order testOrder;

    @BeforeEach
    void setUp() {
        orderBooks = new ConcurrentHashMap<>();
        ReflectionTestUtils.setField(orderBookService, "orderBooks", orderBooks);

        testUser = createTestUser();
        testOrder = createTestOrder();
    }

    private User createTestUser() {
        return User.builder()
                .userId(1L)
                .sub(TEST_USER_SUB)
                .nickname(TEST_USER_NICKNAME)
                .build();
    }

    private Order createTestOrder() {
        return Order.builder()
                .orderId(1L)
                .user(testUser)
                .stockCode(TEST_STOCK_CODE)
                .side(Side.BUY)
                .orderType(OrderType.NORMAL)
                .priceType(PriceType.LIMIT)
                .orderPrice(TEST_ORDER_PRICE)
                .orderQty(TEST_ORDER_QTY)
                .competitionId(TEST_COMPETITION_ID)
                .status(OrderStatus.PENDING)
                .build();
    }

    @Test
    @DisplayName("주문 추가 - 새로운 종목")
    void addOrder_NewStock() {
        // given
        // testOrder는 이미 setUp에서 생성됨

        // when
        orderBookService.addOrder(testOrder);

        // then
        assertThat(orderBooks).containsKey(TEST_STOCK_CODE);
    }

    @Test
    @DisplayName("주문 추가 - 기존 종목")
    void addOrder_ExistingStock() {
        // given
        String stockCode = TEST_STOCK_CODE;
        orderBooks.put(stockCode, mockOrderBook);

        // when
        orderBookService.addOrder(testOrder);

        // then
        verify(mockOrderBook).addOrder(testOrder);
    }

    @Test
    @DisplayName("주문 취소 - 성공")
    void cancelOrder_Success() {
        // given
        String stockCode = TEST_STOCK_CODE;
        Long orderId = 1L;
        orderBooks.put(stockCode, mockOrderBook);

        when(mockOrderBook.removeOrder(orderId)).thenReturn(true);

        // when
        boolean result = orderBookService.cancelOrder(stockCode, orderId);

        // then
        assertThat(result).isTrue();
        verify(mockOrderBook).removeOrder(orderId);
    }

    @Test
    @DisplayName("주문 취소 - 주문북이 없는 경우")
    void cancelOrder_NoOrderBook() {
        // given
        String stockCode = TEST_STOCK_CODE;
        Long orderId = 1L;

        // when
        boolean result = orderBookService.cancelOrder(stockCode, orderId);

        // then
        assertThat(result).isFalse();
    }

    @Test
    @DisplayName("지정가 매칭 조회")
    void findMatchingOrdersAtPrice() {
        // given
        String stockCode = TEST_STOCK_CODE;
        Long price = TEST_ORDER_PRICE;
        List<Order> expectedOrders = List.of(testOrder);
        
        orderBooks.put(stockCode, mockOrderBook);
        when(mockOrderBook.findAndRemoveOrdersAtPrice(price)).thenReturn(expectedOrders);

        // when
        List<Order> result = orderBookService.findMatchingOrdersAtPrice(stockCode, price);

        // then
        assertThat(result).hasSize(1);
        assertThat(result).isEqualTo(expectedOrders);
        verify(mockOrderBook).findAndRemoveOrdersAtPrice(price);
    }

    @Test
    @DisplayName("지정가 매칭 조회 - 주문북이 없는 경우")
    void findMatchingOrdersAtPrice_NoOrderBook() {
        // given
        String stockCode = TEST_STOCK_CODE;
        Long price = TEST_ORDER_PRICE;

        // when
        List<Order> result = orderBookService.findMatchingOrdersAtPrice(stockCode, price);

        // then
        assertThat(result).isEmpty();
    }

    @Test
    @DisplayName("시장가 주문 조회만")
    void findMarketOrdersOnly() {
        // given
        String stockCode = TEST_STOCK_CODE;
        boolean isBuyOrder = true;
        List<Order> expectedOrders = List.of(testOrder);
        
        orderBooks.put(stockCode, mockOrderBook);
        when(mockOrderBook.findMarketOrdersOnly(isBuyOrder)).thenReturn(expectedOrders);

        // when
        List<Order> result = orderBookService.findMarketOrdersOnly(stockCode, isBuyOrder);

        // then
        assertThat(result).hasSize(1);
        assertThat(result).isEqualTo(expectedOrders);
        verify(mockOrderBook).findMarketOrdersOnly(isBuyOrder);
    }

    @Test
    @DisplayName("시장가 주문 조회 및 제거")
    void findMarketOrders() {
        // given
        String stockCode = TEST_STOCK_CODE;
        boolean isBuyOrder = true;
        List<Order> expectedOrders = List.of(testOrder);
        
        orderBooks.put(stockCode, mockOrderBook);
        when(mockOrderBook.findAndRemoveMarketOrders(isBuyOrder)).thenReturn(expectedOrders);

        // when
        List<Order> result = orderBookService.findMarketOrders(stockCode, isBuyOrder);

        // then
        assertThat(result).hasSize(1);
        assertThat(result).isEqualTo(expectedOrders);
        verify(mockOrderBook).findAndRemoveMarketOrders(isBuyOrder);
    }

    @Test
    @DisplayName("호가 기준 지정가 매칭 조회")
    void findMatchingOrdersForMarketPrice() {
        // given
        String stockCode = TEST_STOCK_CODE;
        Long price = TEST_ORDER_PRICE;
        boolean isBuyOrder = true;
        List<Order> expectedOrders = List.of(testOrder);
        
        orderBooks.put(stockCode, mockOrderBook);
        when(mockOrderBook.findAndRemoveMatchingOrders(price, isBuyOrder)).thenReturn(expectedOrders);

        // when
        List<Order> result = orderBookService.findMatchingOrdersForMarketPrice(stockCode, price, isBuyOrder);

        // then
        assertThat(result).hasSize(1);
        assertThat(result).isEqualTo(expectedOrders);
        verify(mockOrderBook).findAndRemoveMatchingOrders(price, isBuyOrder);
    }

    @Test
    @DisplayName("주문 존재 여부 확인 - 존재하는 경우")
    void hasOrder_Exists() {
        // given
        String stockCode = TEST_STOCK_CODE;
        Long orderId = 1L;
        
        orderBooks.put(stockCode, mockOrderBook);
        when(mockOrderBook.hasOrder(orderId)).thenReturn(true);

        // when
        boolean result = orderBookService.hasOrder(stockCode, orderId);

        // then
        assertThat(result).isTrue();
        verify(mockOrderBook).hasOrder(orderId);
    }

    @Test
    @DisplayName("주문 존재 여부 확인 - 주문북이 없는 경우")
    void hasOrder_NoOrderBook() {
        // given
        String stockCode = TEST_STOCK_CODE;
        Long orderId = 1L;

        // when
        boolean result = orderBookService.hasOrder(stockCode, orderId);

        // then
        assertThat(result).isFalse();
    }
}