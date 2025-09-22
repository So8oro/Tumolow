package com.tumolow.repository;

import static org.assertj.core.api.Assertions.assertThat;

import com.tumolow.config.JpaAuditingConfig;
import com.tumolow.entity.Execution;
import com.tumolow.entity.User;
import com.tumolow.enums.PriceType;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(JpaAuditingConfig.class)
class ExecutionRepositoryTest {

    private final String TEST_USER_SUB = "test-sub-123";
    private final String TEST_USER_NICKNAME = "testUser";
    private final Long TEST_COMPETITION_ID = 1L;

    @Autowired
    private ExecutionRepository executionRepository;

    @Autowired
    private UserRepository userRepository;

    private User testUser;

    @BeforeEach
    void setUp() {
        // 테스트 전 데이터베이스 초기화
        executionRepository.deleteAll();
        userRepository.deleteAll();
        
        // 테스트 사용자 생성
        testUser = createTestUser();
    }

    private User createTestUser() {
        userRepository.save(new User(TEST_USER_SUB, TEST_USER_NICKNAME));
        return userRepository.findBySubAndDeletedFalse(TEST_USER_SUB).get();
    }

    @Test
    @DisplayName("사용자별 체결 내역 조회 - execId 내림차순")
    void findByUserIdOrderByExecIdDesc() {
        // given
        Execution execution1 = createExecution(1L, "005930", 100L, 10L, TEST_COMPETITION_ID);
        Execution execution2 = createExecution(2L, "000660", 200L, 5L, TEST_COMPETITION_ID);
        Execution execution3 = createExecution(3L, "003780", 150L, 8L, TEST_COMPETITION_ID);

        executionRepository.saveAll(List.of(execution1, execution2, execution3));

        // when
        List<Execution> executions = executionRepository.findByUserIdOrderByExecIdDesc(testUser.getUserId());

        // then
        assertThat(executions).hasSize(3);
        assertThat(executions.get(0).getExecId()).isGreaterThan(executions.get(1).getExecId());
        assertThat(executions.get(1).getExecId()).isGreaterThan(executions.get(2).getExecId());
    }

    @Test
    @DisplayName("사용자별 특정 종목 체결 내역 조회")
    void findByUserIdAndStockCodeOrderByExecIdDesc() {
        // given
        Execution execution1 = createExecution(1L, "005930", 100L, 10L, TEST_COMPETITION_ID);
        Execution execution2 = createExecution(2L, "005930", 200L, 5L, TEST_COMPETITION_ID);
        Execution execution3 = createExecution(3L, "000660", 150L, 8L, TEST_COMPETITION_ID);

        executionRepository.saveAll(List.of(execution1, execution2, execution3));

        // when
        List<Execution> executions = executionRepository.findByUserIdAndStockCodeOrderByExecIdDesc(
                testUser.getUserId(), "005930");

        // then
        assertThat(executions).hasSize(2);
        assertThat(executions).allMatch(e -> e.getStockCode().equals("005930"));
        assertThat(executions.get(0).getExecId()).isGreaterThan(executions.get(1).getExecId());
    }

    @Test
    @DisplayName("대회별 사용자 체결 내역 조회")
    void findByUserIdAndCompetitionIdOrderByExecIdDesc() {
        // given
        Long competition1 = 1L;
        Long competition2 = 2L;
        
        Execution execution1 = createExecution(1L, "005930", 100L, 10L, competition1);
        Execution execution2 = createExecution(2L, "000660", 200L, 5L, competition1);
        Execution execution3 = createExecution(3L, "MSFT", 150L, 8L, competition2);

        executionRepository.saveAll(List.of(execution1, execution2, execution3));

        // when
        List<Execution> executions = executionRepository.findByUserIdAndCompetitionIdOrderByExecIdDesc(
                testUser.getUserId(), competition1);

        // then
        assertThat(executions).hasSize(2);
        assertThat(executions).allMatch(e -> e.getCompetitionId().equals(competition1));
    }

    @Test
    @DisplayName("특정 주문의 체결 내역 조회")
    void findByOrderIdOrderByExecIdDesc() {
        // given
        Long orderId = 100L;
        Execution execution1 = createExecution(orderId, "005930", 100L, 5L, TEST_COMPETITION_ID);
        Execution execution2 = createExecution(orderId, "005930", 105L, 5L, TEST_COMPETITION_ID);
        Execution execution3 = createExecution(200L, "005930", 110L, 10L, TEST_COMPETITION_ID);

        executionRepository.saveAll(List.of(execution1, execution2, execution3));

        // when
        List<Execution> executions = executionRepository.findByOrderIdOrderByExecIdDesc(orderId);

        // then
        assertThat(executions).hasSize(2);
        assertThat(executions).allMatch(e -> e.getOrderId().equals(orderId));
    }

    @Test
    @DisplayName("사용자의 총 체결 수 조회")
    void countByUserId() {
        // given
        Execution execution1 = createExecution(1L, "005930", 100L, 10L, TEST_COMPETITION_ID);
        Execution execution2 = createExecution(2L, "000660", 200L, 5L, TEST_COMPETITION_ID);
        Execution execution3 = createExecution(3L, "003780", 150L, 8L, TEST_COMPETITION_ID);

        executionRepository.saveAll(List.of(execution1, execution2, execution3));

        // when
        long count = executionRepository.countByUserId(testUser.getUserId());

        // then
        assertThat(count).isEqualTo(3);
    }

    @Test
    @DisplayName("대회별 사용자별 특정 종목 총 체결 금액 합계")
    void sumExecTotPriceByUserIdAndStockCodeAndCompetitionId() {
        // given
        String stockCode = "005930";
        Execution execution1 = createExecution(1L, stockCode, 100L, 10L, TEST_COMPETITION_ID); // 1000
        Execution execution2 = createExecution(2L, stockCode, 200L, 5L, TEST_COMPETITION_ID);  // 1000
        Execution execution3 = createExecution(3L, "000660", 150L, 8L, TEST_COMPETITION_ID);   // 다른 종목
        Execution execution4 = createExecution(4L, stockCode, 300L, 2L, 2L);            // 다른 대회

        executionRepository.saveAll(List.of(execution1, execution2, execution3, execution4));

        // when
        Long totalAmount = executionRepository.sumExecTotPriceByUserIdAndStockCodeAndCompetitionId(
                testUser.getUserId(), stockCode, TEST_COMPETITION_ID);

        // then
        assertThat(totalAmount).isEqualTo(2000L); // 1000 + 1000
    }

    private Execution createExecution(Long orderId, String stockCode, Long execPrice, Long execQty, Long competitionId) {
        return Execution.builder()
                .orderId(orderId)
                .userId(testUser.getUserId())
                .stockCode(stockCode)
                .execPrice(execPrice)
                .execQty(execQty)
                .execTotPrice(execPrice * execQty)
                .priceType(PriceType.LIMIT)
                .competitionId(competitionId)
                .build();
    }
}