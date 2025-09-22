package com.tumolow.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.tumolow.entity.Execution;
import com.tumolow.entity.Order;
import com.tumolow.entity.User;
import com.tumolow.enums.OrderStatus;
import com.tumolow.enums.OrderType;
import com.tumolow.enums.PriceType;
import com.tumolow.enums.Side;
import com.tumolow.repository.ExecutionRepository;
import java.time.OffsetDateTime;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@SpringBootTest
@ActiveProfiles("test")
class ExecutionServiceTest {

    private final String TEST_USER_SUB = "test-sub-123";
    private final String TEST_USER_NICKNAME = "testUser";
    private final String TEST_STOCK_CODE = "000660";
    private final Long TEST_ORDER_PRICE = 100L;
    private final Long TEST_ORDER_QTY = 10L;
    private final Long TEST_COMPETITION_ID = 1L;

    @Autowired
    private ExecutionService executionService;

    @MockitoBean
    private ExecutionRepository executionRepository;

    private User testUser;
    private Order testOrder;

    @BeforeEach
    void setUp() {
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
    @DisplayName("체결 내역 저장")
    void saveExecution() {
        // given
        Long execPrice = 105L;
        PriceType priceType = PriceType.LIMIT;

        Execution expectedExecution = Execution.builder()
                .execId(1L)
                .orderId(testOrder.getOrderId())
                .userId(testUser.getUserId())
                .stockCode(testOrder.getStockCode())
                .execPrice(execPrice)
                .execQty(testOrder.getOrderQty())
                .execTotPrice(execPrice * testOrder.getOrderQty())
                .priceType(priceType)
                .competitionId(testOrder.getCompetitionId())
                .execTime(OffsetDateTime.now())
                .build();

        when(executionRepository.save(any(Execution.class))).thenReturn(expectedExecution);

        // when
        Execution savedExecution = executionService.saveExecution(testOrder, execPrice, priceType);

        // then
        assertThat(savedExecution).isNotNull();
        assertThat(savedExecution.getOrderId()).isEqualTo(testOrder.getOrderId());
        assertThat(savedExecution.getUserId()).isEqualTo(testUser.getUserId());
        assertThat(savedExecution.getStockCode()).isEqualTo(testOrder.getStockCode());
        assertThat(savedExecution.getExecPrice()).isEqualTo(execPrice);
        assertThat(savedExecution.getExecQty()).isEqualTo(testOrder.getOrderQty());
        assertThat(savedExecution.getExecTotPrice()).isEqualTo(execPrice * testOrder.getOrderQty());
        assertThat(savedExecution.getPriceType()).isEqualTo(priceType);
        assertThat(savedExecution.getCompetitionId()).isEqualTo(testOrder.getCompetitionId());
    }

    @Test
    @DisplayName("사용자별 체결 내역 조회")
    void getUserExecutions() {
        // given
        Long userId = testUser.getUserId();
        List<Execution> expectedExecutions = List.of(
                createExecution(1L, "AAPL", 100L),
                createExecution(2L, "GOOGL", 200L)
        );

        when(executionRepository.findByUserIdOrderByExecIdDesc(userId)).thenReturn(expectedExecutions);

        // when
        List<Execution> executions = executionService.getUserExecutions(userId);

        // then
        assertThat(executions).hasSize(2);
        assertThat(executions).isEqualTo(expectedExecutions);
    }

    @Test
    @DisplayName("사용자별 특정 종목 체결 내역 조회")
    void getUserStockExecutions() {
        // given
        Long userId = testUser.getUserId();
        String stockCode = "AAPL";
        List<Execution> expectedExecutions = List.of(createExecution(1L, stockCode, 100L));

        when(executionRepository.findByUserIdAndStockCodeOrderByExecIdDesc(userId, stockCode))
                .thenReturn(expectedExecutions);

        // when
        List<Execution> executions = executionService.getUserStockExecutions(userId, stockCode);

        // then
        assertThat(executions).hasSize(1);
        assertThat(executions.get(0).getStockCode()).isEqualTo(stockCode);
    }

    @Test
    @DisplayName("대회별 사용자 체결 내역 조회")
    void getUserExecutionsByCompetition() {
        // given
        Long userId = testUser.getUserId();
        Long competitionId = 1L;
        List<Execution> expectedExecutions = List.of(createExecution(1L, "AAPL", 100L));

        when(executionRepository.findByUserIdAndCompetitionIdOrderByExecIdDesc(userId, competitionId))
                .thenReturn(expectedExecutions);

        // when
        List<Execution> executions = executionService.getUserExecutionsByCompetition(userId, competitionId);

        // then
        assertThat(executions).hasSize(1);
        assertThat(executions.get(0).getCompetitionId()).isEqualTo(competitionId);
    }

    @Test
    @DisplayName("특정 주문의 체결 내역 조회")
    void getOrderExecutions() {
        // given
        Long orderId = testOrder.getOrderId();
        List<Execution> expectedExecutions = List.of(createExecution(orderId, "AAPL", 100L));

        when(executionRepository.findByOrderIdOrderByExecIdDesc(orderId)).thenReturn(expectedExecutions);

        // when
        List<Execution> executions = executionService.getOrderExecutions(orderId);

        // then
        assertThat(executions).hasSize(1);
        assertThat(executions.get(0).getOrderId()).isEqualTo(orderId);
    }

    @Test
    @DisplayName("사용자 체결 통계")
    void getUserExecutionCount() {
        // given
        Long userId = testUser.getUserId();
        long expectedCount = 5L;

        when(executionRepository.countByUserId(userId)).thenReturn(expectedCount);

        // when
        long count = executionService.getUserExecutionCount(userId);

        // then
        assertThat(count).isEqualTo(expectedCount);
    }

    @Test
    @DisplayName("대회별 사용자별 특정 종목 총 체결 금액 - 정상 케이스")
    void getUserStockTotalAmountByCompetition() {
        // given
        Long userId = testUser.getUserId();
        String stockCode = "AAPL";
        Long competitionId = 1L;
        Long expectedAmount = 1000L;

        when(executionRepository.sumExecTotPriceByUserIdAndStockCodeAndCompetitionId(userId, stockCode, competitionId))
                .thenReturn(expectedAmount);

        // when
        Long totalAmount = executionService.getUserStockTotalAmountByCompetition(userId, stockCode, competitionId);

        // then
        assertThat(totalAmount).isEqualTo(expectedAmount);
    }

    @Test
    @DisplayName("대회별 사용자별 특정 종목 총 체결 금액 - null 반환 시 0L 반환")
    void getUserStockTotalAmountByCompetition_WhenNull() {
        // given
        Long userId = testUser.getUserId();
        String stockCode = "AAPL";
        Long competitionId = 1L;

        when(executionRepository.sumExecTotPriceByUserIdAndStockCodeAndCompetitionId(userId, stockCode, competitionId))
                .thenReturn(null);

        // when
        Long totalAmount = executionService.getUserStockTotalAmountByCompetition(userId, stockCode, competitionId);

        // then
        assertThat(totalAmount).isEqualTo(0L);
    }

    private Execution createExecution(Long orderId, String stockCode, Long execPrice) {
        return Execution.builder()
                .execId(1L)
                .orderId(orderId)
                .userId(testUser.getUserId())
                .stockCode(stockCode)
                .execPrice(execPrice)
                .execQty(TEST_ORDER_QTY)
                .execTotPrice(execPrice * TEST_ORDER_QTY)
                .priceType(PriceType.LIMIT)
                .competitionId(TEST_COMPETITION_ID)
                .execTime(OffsetDateTime.now())
                .build();
    }
}