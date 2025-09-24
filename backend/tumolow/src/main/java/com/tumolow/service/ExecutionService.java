package com.tumolow.service;

import com.tumolow.entity.Execution;
import com.tumolow.entity.Order;
import com.tumolow.enums.PriceType;
import com.tumolow.repository.ExecutionRepository;
import java.time.OffsetDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class ExecutionService {

    private final ExecutionRepository executionRepository;

    /**
     * 체결 내역 저장
     */
    @Transactional
    public Execution saveExecution(Order order, Long execPrice, PriceType priceType) {
        Long execTotPrice = execPrice * order.getOrderQty();

        Execution execution = Execution.builder()
                .orderId(order.getOrderId())
                .userId(order.getUser().getUserId())
                .stockCode(order.getStockCode())
                .execPrice(execPrice)
                .execQty(order.getOrderQty())
                .execTotPrice(execTotPrice)
                .priceType(priceType)
                .competitionId(order.getCompetitionId())
                .build();

        Execution savedExecution = executionRepository.save(execution);

        log.info("Execution saved: {} for User {} - {} {} {}@{}",
                savedExecution.getExecId(),
                order.getUser().getUserId(),
                order.getStockCode(),
                order.getSide(),
                order.getOrderQty(),
                execPrice);

        return savedExecution;
    }

    /**
     * 사용자별 체결 내역 조회
     */
    @Transactional(readOnly = true)
    public List<Execution> getUserExecutions(Long userId) {
        return executionRepository.findByUserIdOrderByExecIdDesc(userId);
    }

    /**
     * 사용자별 특정 종목 체결 내역 조회
     */
    @Transactional(readOnly = true)
    public List<Execution> getUserStockExecutions(Long userId, String stockCode) {
        return executionRepository.findByUserIdAndStockCodeOrderByExecIdDesc(userId, stockCode);
    }

    /**
     * 특정 주문의 체결 내역 조회
     */
    @Transactional(readOnly = true)
    public List<Execution> getOrderExecutions(Long orderId) {
        return executionRepository.findByOrderIdOrderByExecIdDesc(orderId);
    }

    /**
     * 대회별 사용자 체결 내역 조회
     */
    @Transactional(readOnly = true)
    public List<Execution> getUserExecutionsByCompetition(Long userId, Long competitionId) {
        return executionRepository.findByUserIdAndCompetitionIdOrderByExecIdDesc(userId, competitionId);
    }

    /**
     * 종목별 체결 내역 조회
     */
    @Transactional(readOnly = true)
    public List<Execution> getStockExecutions(String stockCode) {
        return executionRepository.findByStockCodeOrderByExecIdDesc(stockCode);
    }

    /**
     * 사용자 체결 통계
     */
    @Transactional(readOnly = true)
    public long getUserExecutionCount(Long userId) {
        return executionRepository.countByUserId(userId);
    }
    
    /**
     * 대회별 사용자별 특정 종목 총 체결 금액
     */
    @Transactional(readOnly = true)
    public Long getUserStockTotalAmountByCompetition(Long userId, String stockCode, Long competitionId) {
        Long totalAmount = executionRepository.sumExecTotPriceByUserIdAndStockCodeAndCompetitionId(userId, stockCode, competitionId);
        return totalAmount != null ? totalAmount : 0L;
    }

    /**
     * 여러 주문의 체결 내역을 한 번에 조회 (성능 최적화)
     */
    @Transactional(readOnly = true)
    public List<Execution> getExecutionsByOrderIds(List<Long> orderIds) {
        if (orderIds == null || orderIds.isEmpty()) {
            return List.of();
        }
        return executionRepository.findByOrderIdInOrderByExecIdDesc(orderIds);
    }

}