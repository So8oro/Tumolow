//package com.tumolow.service;
//
//import static org.assertj.core.api.Assertions.assertThat;
//import static org.junit.jupiter.api.Assertions.assertFalse;
//import static org.junit.jupiter.api.Assertions.assertThrows;
//import static org.junit.jupiter.api.Assertions.assertTrue;
//import static org.mockito.ArgumentMatchers.any;
//import static org.mockito.Mockito.when;
//
//import com.tumolow.dto.OrderDto;
//import com.tumolow.entity.Order;
//import com.tumolow.entity.User;
//import com.tumolow.enums.OrderType;
//import com.tumolow.enums.PriceType;
//import com.tumolow.enums.Side;
//import com.tumolow.repository.OrderRepository;
//import com.tumolow.repository.UserRepository;
//import com.tumolow.service.cashbalance.CashBalanceService;
//import java.util.List;
//import java.util.Optional;
//import org.junit.jupiter.api.BeforeEach;
//import org.junit.jupiter.api.DisplayName;
//import org.junit.jupiter.api.Test;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.boot.test.context.SpringBootTest;
//import org.springframework.boot.test.mock.mockito.MockBean;
//import org.springframework.test.context.ActiveProfiles;
//import org.springframework.transaction.annotation.Transactional;
//
//@SpringBootTest
//@ActiveProfiles("test")
//@Transactional
//public class OrderServiceImplTest {
//    private final String TEST_USER_SUB = "test-user-sub";
//    private final String TEST_USER_NICKNAME = "test-user-nick";
//    private final String TEST_STOCK_CODE = "000660";
//    private final String TEST_STOCK_CODE_INVALID = "999999";
//    private final Long TEST_ORDER_PRICE = 1000L;
//    private final Long TEST_ORDER_QTY = 1L;
//    private final Long TEST_ORDER_PRICE2 = 100000L;
//    private final Long TEST_ORDER_QTY2 = 10L;
//    private final Long TEST_COMPETITION_ID = 1L;
//
//    @Autowired
//    private OrderRepository orderRepository;
//
//    @Autowired
//    private UserRepository userRepository;
//
//    @Autowired
//    private OrderService orderService;
//
//    @MockBean
//    private CashBalanceService cashBalanceService;
//
//    @BeforeEach
//    void setUp() {
//        // 테스트 전 데이터베이스 초기화
//        orderRepository.deleteAll();
//        userRepository.deleteAll();
//
//        // CashBalanceService Mock 설정
//        when(cashBalanceService.getCashBalance(any())).thenReturn(10000000L);
//    }
//
//    @Test
//    @DisplayName("createOrder must succeed with valid input")
//    void createOrder_success() {
//        // given
//        User user = createTestUser();
//        Order order = createTestOrder(user);
//
//        // when
//        OrderDto ret = orderService.createOrder(user.getUserId(), order.toDto());
//
//        // then
//        assertThat(ret.getOrderPrice()).isEqualTo(order.getOrderPrice());
//        assertThat(ret.getOrderQty()).isEqualTo(order.getOrderQty());
//        assertThat(ret.getCompetitionId()).isEqualTo(order.getCompetitionId());
//        assertThat(ret.getOrderType()).isEqualTo(order.getOrderType());
//        assertThat(ret.getPriceType()).isEqualTo(order.getPriceType());
//    }
//
//    @Test
//    @DisplayName("createOrder must throw exception with invalid input")
//    void createOrder_fail() {
//        // given
//        User user = createTestUser();
//        OrderDto orderWrongPrice = createTestOrderWithInvalidPrice(user).toDto();
//        OrderDto orderWrongQty = createTestOrderWithInvalidQty(user).toDto();
//        OrderDto orderWrongStockCode = createTestOrderWithInvalidStockCode(user).toDto();
//
//        // when & then
//        assertThrows(Exception.class, () -> orderService.createOrder(user.getUserId(), orderWrongPrice));
//        assertThrows(Exception.class, () -> orderService.createOrder(user.getUserId(), orderWrongQty));
//        assertThrows(Exception.class, () -> orderService.createOrder(user.getUserId(), orderWrongStockCode));
//    }
//
//    @Test
//    @DisplayName("updateOrder must succeed with valid input")
//    void updateOrder_success() {
//        // given
//        User user = createTestUser();
//        Order order = createTestOrder(user);
//        OrderDto createdOrder = orderService.createOrder(user.getUserId(), order.toDto());
//
//        // when
//        OrderDto ret = orderService.updateOrder(
//                user.getUserId(),
//                createdOrder.getOrderId(),
//                TEST_ORDER_PRICE2,
//                TEST_ORDER_QTY2
//        );
//
//        // then
//        Optional<Order> original = orderRepository.findById(createdOrder.getOrderId());
//        assertTrue(original.isPresent());
//        assertTrue(original.get().getIsDeleted());
//        assertThat(ret.getOrderId()).isNotEqualTo(original.get().getOrderId());
//        assertThat(ret.getOrderPrice()).isEqualTo(TEST_ORDER_PRICE2);
//        assertThat(ret.getOrderQty()).isEqualTo(TEST_ORDER_QTY2);
//        assertThat(ret.getUserId()).isEqualTo(original.get().getUser().getUserId());
//        assertThat(ret.getStockCode()).isEqualTo(original.get().getStockCode());
//    }
//
//    @Test
//    @DisplayName("updateOrder must fail with invalid input")
//    void updateOrder_fail() {
//        // given
//        User user = createTestUser();
//        Order order = createTestOrder(user);
//        OrderDto createdOrder = orderService.createOrder(user.getUserId(), order.toDto());
//        Order order2 = createTestOrder(user);
//        Order createdOrder2 = orderRepository.save(order2);
//        createdOrder2.delete();
//        orderRepository.save(createdOrder2);
//
//        // when & then
//        assertThrows(Exception.class, () -> orderService.updateOrder(
//                user.getUserId(),
//                createdOrder.getOrderId(),
//                -1L,
//                TEST_ORDER_QTY2
//        ));
//        assertThrows(Exception.class, () -> orderService.updateOrder(
//                user.getUserId(),
//                createdOrder.getOrderId(),
//                TEST_ORDER_PRICE2,
//                -1L
//        ));
//        assertThrows(Exception.class, () -> orderService.updateOrder(
//                user.getUserId(),
//                createdOrder2.getOrderId(),
//                TEST_ORDER_PRICE2,
//                TEST_ORDER_QTY2
//        ));
//    }
//
//    @Test
//    @DisplayName("getOrder must succeed with valid input")
//    void getOrder_success() {
//        // given
//        User user = createTestUser();
//        Order order = createTestOrder(user);
//        Order createdOrder = orderRepository.save(order);
//
//        // when
//        OrderDto foundOrder = orderService.getOrder(user.getUserId(), createdOrder.getOrderId());
//        List<OrderDto> foundOrder2 = orderService.getOrder(user.getUserId(), createdOrder.getStockCode());
//
//        // then
//        assertThat(foundOrder.getOrderId()).isEqualTo(createdOrder.toDto().getOrderId());
//        assertThat(foundOrder2).isNotEmpty();
//        assertThat(foundOrder2.getFirst().getOrderId()).isEqualTo(createdOrder.toDto().getOrderId());
//    }
//
//    @Test
//    @DisplayName("getOrder must fail with invalid input")
//    void getOrder_fail() {
//        // given
//        User user = createTestUser();
//        Order order = createTestOrder(user);
//        Order createdOrder = orderRepository.save(order);
//
//        // when & then
//        assertThrows(Exception.class, () -> orderService.getOrder(user.getUserId(), -1L));
//    }
//
//    @Test
//    @DisplayName("getOrder with StockCode must succeed with valid input")
//    void getOrderStockCode_success() {
//        // given
//        User user = createTestUser();
//        Order order = createTestOrder(user);
//        Order createdOrder = orderRepository.save(order);
//        Order order2 = createTestOrder(user);
//        Order createdOrder2 = orderRepository.save(order2);
//        Order order3 = createTestOrder(user);
//        Order createdOrder3 = orderRepository.save(order3);
//        createdOrder3.delete();
//        orderRepository.save(createdOrder3);
//
//        // when
//        List<OrderDto> foundOrder = orderService.getOrder(user.getUserId(), TEST_STOCK_CODE);
//
//        // then
//        assertFalse(foundOrder.isEmpty());
//        assertThat(foundOrder.size()).isEqualTo(2);
//        // 최신순
//        assertThat(foundOrder.getFirst().getOrderId()).isEqualTo(createdOrder2.toDto().getOrderId());
//    }
//
//    @Test
//    @DisplayName("getOrder with StockCode must fail with invalid input")
//    void getOrderStockCode_fail() {
//        // given
//        User user = createTestUser();
//        Order order = createTestOrder(user);
//        Order createdOrder = orderRepository.save(order);
//
//        // when
//        List<OrderDto> foundOrder = orderService.getOrder(user.getUserId(), TEST_STOCK_CODE_INVALID);
//        // then
//        //assertThrows(Exception.class, () -> orderService.getOrder(user.getUserId(), TEST_STOCK_CODE_INVALID));
//        assertThat(foundOrder.size()).isEqualTo(0);
//    }
//
//    @Test
//    @DisplayName("getAllOrders must succeed with valid input")
//    void getAllOrders_success() {
//        // given
//        User user = createTestUser();
//        Order order = createTestOrder(user);
//        Order createdOrder = orderRepository.save(order);
//        Order order2 = createTestOrder(user);
//        Order createdOrder2 = orderRepository.save(order2);
//
//        // when
//        List<OrderDto> allOrders = orderService.getAllOrders(user.getUserId());
//
//        // then
//        assertThat(allOrders.size()).isEqualTo(2);
//        assertThat(allOrders.getFirst().getOrderId()).isEqualTo(createdOrder2.toDto().getOrderId());
//    }
//
//    @Test
//    @DisplayName("deleteOrder must succeed with valid input")
//    void deleteOrder_success() {
//        // given
//        User user = createTestUser();
//        Order order = createTestOrder(user);
//        Order createdOrder = orderRepository.save(order);
//
//        // when
//        OrderDto deletedOrder = orderService.deleteOrder(user.getUserId(), createdOrder.getOrderId());
//
//        // then
//        Optional<Order> foundOrder = orderRepository.findById(createdOrder.getOrderId());
//        assertTrue(foundOrder.get().getIsDeleted());
//    }
//
//    @Test
//    @DisplayName("deleteOrder must fail with invalid input")
//    void deleteOrder_fail() {
//        // given
//        User user = createTestUser();
//        Order order = createTestOrder(user);
//        Order createdOrder = orderRepository.save(order);
//
//        // when & then
//        assertThrows(Exception.class, () -> orderService.deleteOrder(user.getUserId(), 999L));
//    }
//
//    // ==== helper ====
//
//    private User createTestUser() {
//        userRepository.save(new User(TEST_USER_SUB, TEST_USER_NICKNAME));
//        return userRepository.findBySubAndDeletedFalse(TEST_USER_SUB).get();
//    }
//
//    private Order createTestOrderWithInvalidPrice(User user) {
//        return Order.builder()
//                .side(Side.BUY)
//                .orderType(OrderType.NORMAL)
//                .priceType(PriceType.LIMIT)
//                .orderPrice(-1L)
//                .orderQty(TEST_ORDER_QTY)
//                .user(user)
//                .stockCode(TEST_STOCK_CODE)
//                .competitionId(TEST_COMPETITION_ID)
//                .build();
//    }
//
//    private Order createTestOrderWithInvalidQty(User user) {
//        return Order.builder()
//                .side(Side.BUY)
//                .orderType(OrderType.NORMAL)
//                .priceType(PriceType.LIMIT)
//                .orderPrice(TEST_ORDER_PRICE)
//                .orderQty(-1L)
//                .user(user)
//                .stockCode(TEST_STOCK_CODE)
//                .competitionId(TEST_COMPETITION_ID)
//                .build();
//    }
//
//    private Order createTestOrderWithInvalidStockCode(User user) {
//        return Order.builder()
//                .side(Side.BUY)
//                .orderType(OrderType.NORMAL)
//                .priceType(PriceType.LIMIT)
//                .orderPrice(TEST_ORDER_PRICE)
//                .orderQty(TEST_ORDER_QTY)
//                .user(user)
//                .stockCode("999999")
//                .competitionId(TEST_COMPETITION_ID)
//                .build();
//    }
//
//    private Order createTestOrder(User user) {
//        return Order.builder()
//                .side(Side.BUY)
//                .orderType(OrderType.NORMAL)
//                .priceType(PriceType.LIMIT)
//                .orderPrice(TEST_ORDER_PRICE)
//                .orderQty(TEST_ORDER_QTY)
//                .user(user)
//                .stockCode(TEST_STOCK_CODE)
//                .competitionId(TEST_COMPETITION_ID)
//                .build();
//    }
//}
