//package com.tumolow.controller;
//
//import static org.mockito.ArgumentMatchers.any;
//import static org.mockito.Mockito.when;
//import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
//import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
//import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
//import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
//import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
//import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
//import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
//
//import com.fasterxml.jackson.databind.ObjectMapper;
//import com.tumolow.dto.request.AmendOrderRequest;
//import com.tumolow.dto.request.PlaceOrderRequest;
//import com.tumolow.entity.Order;
//import com.tumolow.entity.User;
//import com.tumolow.enums.OrderType;
//import com.tumolow.enums.PriceType;
//import com.tumolow.enums.Side;
//import com.tumolow.repository.OrderRepository;
//import com.tumolow.repository.UserRepository;
//import com.tumolow.security.CustomUserDetails;
//import com.tumolow.service.OrderService;
//import com.tumolow.service.cashbalance.CashBalanceService;
//import java.util.List;
//import org.junit.jupiter.api.BeforeEach;
//import org.junit.jupiter.api.DisplayName;
//import org.junit.jupiter.api.Test;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
//import org.springframework.boot.test.context.SpringBootTest;
//import org.springframework.boot.test.mock.mockito.MockBean;
//import org.springframework.http.MediaType;
//import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
//import org.springframework.security.core.authority.SimpleGrantedAuthority;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.test.context.ActiveProfiles;
//import org.springframework.test.web.servlet.MockMvc;
//import org.springframework.transaction.annotation.Transactional;
//
//@SpringBootTest
//@AutoConfigureMockMvc
//@ActiveProfiles("test")
//@Transactional
//public class OrderControllerTest {
//    private final String TEST_USER_SUB = "test-user-sub";
//    private final String TEST_USER_NICKNAME = "test-user-nick";
//    private final String TEST_STOCK_CODE = "000660";
//    private final Long TEST_ORDER_PRICE = 1000L;
//    private final Long TEST_ORDER_QTY = 1L;
//    private final Long TEST_COMPETITION_ID = 1L;
//
//    @Autowired
//    private MockMvc mockMvc;
//
//    @Autowired
//    private ObjectMapper objectMapper;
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
//    @DisplayName("주문 생성 테스트")
//    void placeOrder_ShouldReturnCommonOrderResponse() throws Exception {
//        // Given
//        User testUser = createTestUser();
//        PlaceOrderRequest request = PlaceOrderRequest.builder()
//                .side(Side.BUY)
//                .orderType(OrderType.NORMAL)
//                .priceType(PriceType.LIMIT)
//                .orderPrice(TEST_ORDER_PRICE)
//                .orderQty(TEST_ORDER_QTY)
//                .stockCode(TEST_STOCK_CODE)
//                .build();
//
//        // When & Then
//        mockMvc.perform(post("/api/orders")
//                        .header("Authorization", "Bearer test-token")
//                        .contentType(MediaType.APPLICATION_JSON)
//                        .content(objectMapper.writeValueAsString(request))
//                        .with(csrf()))
//                .andExpect(status().isOk())
//                .andExpect(jsonPath("$.side").value("BUY"))
//                .andExpect(jsonPath("$.stockCode").value(TEST_STOCK_CODE))
//                .andExpect(jsonPath("$.orderPrice").value(TEST_ORDER_PRICE))
//                .andExpect(jsonPath("$.orderQty").value(TEST_ORDER_QTY));
//    }
//
//    @Test
//    @DisplayName("특정 주문 조회 테스트")
//    void findOneOrder_ShouldReturnFoundOrderResponse() throws Exception {
//        // Given
//        User testUser = createTestUser();
//        Order order = createTestOrder(testUser);
//        Order savedOrder = orderRepository.save(order);
//
//        // When & Then
//        mockMvc.perform(get("/api/orders/" + savedOrder.getOrderId())
//                        .header("Authorization", "Bearer test-token")
//                        .with(csrf()))
//                .andExpect(status().isOk())
//                .andExpect(jsonPath("$.orderId").value(savedOrder.getOrderId()))
//                .andExpect(jsonPath("$.side").value("BUY"))
//                .andExpect(jsonPath("$.stockCode").value(TEST_STOCK_CODE));
//    }
//
//    @Test
//    @DisplayName("전체 주문 목록 조회 테스트")
//    void findAllOrder_ShouldReturnFoundOrderListResponse() throws Exception {
//        // Given
//        User testUser = createTestUser();
//
//        // 실제 주문 데이터 생성
//        Order order1 = Order.builder()
//                .side(Side.BUY)
//                .orderType(OrderType.NORMAL)
//                .priceType(PriceType.LIMIT)
//                .orderPrice(TEST_ORDER_PRICE)
//                .orderQty(TEST_ORDER_QTY)
//                .stockCode(TEST_STOCK_CODE)
//                .user(testUser)
//                .competitionId(TEST_COMPETITION_ID)
//                .build();
//        Order order2 = Order.builder()
//                .side(Side.SELL)
//                .orderType(OrderType.NORMAL)
//                .priceType(PriceType.LIMIT)
//                .orderPrice(TEST_ORDER_PRICE)
//                .orderQty(TEST_ORDER_QTY)
//                .stockCode("005930")
//                .user(testUser)
//                .competitionId(TEST_COMPETITION_ID)
//                .build();
//        orderRepository.save(order1);
//        orderRepository.save(order2);
//
//        // When & Then
//        mockMvc.perform(get("/api/orders")
//                        .header("Authorization", "Bearer test-token")
//                        .with(csrf()))
//                .andExpect(status().isOk())
//                .andExpect(jsonPath("$.Out").isArray())
//                .andExpect(jsonPath("$.Out.length()").value(2));
//    }
//
//    @Test
//    @DisplayName("종목별 주문 목록 조회 테스트")
//    void findAllOrder_WithStockCode_ShouldReturnFilteredOrders() throws Exception {
//        // Given
//        User testUser = createTestUser();
//        Order order1 = createTestOrder(testUser);
//        Order order2 = Order.builder()
//                .side(Side.SELL)
//                .orderType(OrderType.NORMAL)
//                .priceType(PriceType.LIMIT)
//                .orderPrice(TEST_ORDER_PRICE)
//                .orderQty(TEST_ORDER_QTY)
//                .user(testUser)
//                .stockCode("005930")
//                .competitionId(TEST_COMPETITION_ID)
//                .build();
//        orderRepository.save(order1);
//        orderRepository.save(order2);
//
//        // When & Then
//        mockMvc.perform(get("/api/orders")
//                        .param("stockCode", TEST_STOCK_CODE)
//                        .header("Authorization", "Bearer test-token")
//                        .with(csrf()))
//                .andExpect(status().isOk())
//                .andExpect(jsonPath("$.Out").isArray())
//                .andExpect(jsonPath("$.Out[0].stockCode").value(TEST_STOCK_CODE));
//    }
//
//    @Test
//    @DisplayName("주문 정정 테스트")
//    void amendOrder_ShouldReturnCommonOrderResponse() throws Exception {
//        // Given
//        User testUser = createTestUser();
//        Order order = createTestOrder(testUser);
//        Order savedOrder = orderRepository.save(order);
//
//        AmendOrderRequest request = AmendOrderRequest.builder()
//                .orderPrice(2000L)
//                .orderQty(2L)
//                .build();
//
//        // When & Then
//        mockMvc.perform(put("/api/orders/" + savedOrder.getOrderId())
//                        .header("Authorization", "Bearer test-token")
//                        .contentType(MediaType.APPLICATION_JSON)
//                        .content(objectMapper.writeValueAsString(request))
//                        .with(csrf()))
//                .andExpect(status().isOk())
//                .andExpect(jsonPath("$.orderPrice").value(2000L))
//                .andExpect(jsonPath("$.orderQty").value(2L));
//    }
//
//    @Test
//    @DisplayName("주문 취소 테스트")
//    void cancelOrder_ShouldReturnCancelOrderResponse() throws Exception {
//        // Given
//        User testUser = createTestUser();
//        Order order = createTestOrder(testUser);
//        Order savedOrder = orderRepository.save(order);
//
//        // When & Then
//        mockMvc.perform(delete("/api/orders/" + savedOrder.getOrderId())
//                        .header("Authorization", "Bearer test-token")
//                        .with(csrf()))
//                .andExpect(status().isOk())
//                .andExpect(jsonPath("$.orderId").value(savedOrder.getOrderId()));
//    }
//
//    @Test
//    @DisplayName("잘못된 요청 데이터 테스트")
//    void placeOrder_WithInvalidData_ShouldReturnBadRequest() throws Exception {
//        // Given
//        createTestUser();
//        String invalidRequest = "{"
//                + "\"side\": \"INVALID_SIDE\","
//                + "\"orderType\": \"NORMAL\","
//                + "\"priceType\": \"LIMIT\","
//                + "\"orderPrice\": 50000,"
//                + "\"orderQty\": 10,"
//                + "\"stockCode\": \"005930\""
//                + "}";
//
//        // When & Then
//        mockMvc.perform(post("/api/orders")
//                        .header("Authorization", "Bearer test-token")
//                        .contentType(MediaType.APPLICATION_JSON)
//                        .content(invalidRequest)
//                        .with(csrf()))
//                .andExpect(status().is5xxServerError());
//    }
//
//    private User createTestUser() {
//        User user = new User(TEST_USER_SUB, TEST_USER_NICKNAME);
//        User savedUser = userRepository.save(user);
//
//        // Security Context 설정
//        CustomUserDetails principal = new CustomUserDetails(
//                savedUser.getUserId(),
//                savedUser.getSub(),
//                false,
//                List.of(new SimpleGrantedAuthority("ROLE_USER"))
//        );
//        UsernamePasswordAuthenticationToken auth =
//                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());
//        SecurityContextHolder.getContext().setAuthentication(auth);
//
//        return savedUser;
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