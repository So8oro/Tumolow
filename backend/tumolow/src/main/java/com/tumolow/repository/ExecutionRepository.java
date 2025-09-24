package com.tumolow.repository;

import com.tumolow.entity.Execution;
import java.time.OffsetDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ExecutionRepository extends JpaRepository<Execution, Long> {

    /**
     * 사용자별 체결 내역 조회 (최신순)
     */
    List<Execution> findByUserIdOrderByExecIdDesc(Long userId);

    /**
     * 사용자별 특정 종목 체결 내역 조회 (최신순)
     */
    List<Execution> findByUserIdAndStockCodeOrderByExecIdDesc(Long userId, String stockCode);

    /**
     * 특정 주문의 체결 내역 조회
     */
    List<Execution> findByOrderIdOrderByExecIdDesc(Long orderId);

    /**
     * 대회별 사용자 체결 내역 조회
     */
    List<Execution> findByUserIdAndCompetitionIdOrderByExecIdDesc(Long userId, Long competitionId);

    /**
     * 종목별 체결 내역 조회 (최신순)
     */
    List<Execution> findByStockCodeOrderByExecIdDesc(String stockCode);

    /**
     * 사용자의 총 체결 수 조회
     */
    long countByUserId(Long userId);
    
    /**
     * 대회별 사용자별 특정 종목 총 체결 금액 합계
     */
    @Query("SELECT SUM(e.execTotPrice) FROM Execution e WHERE e.userId = :userId AND e.stockCode = :stockCode AND e.competitionId = :competitionId")
    Long sumExecTotPriceByUserIdAndStockCodeAndCompetitionId(@Param("userId") Long userId, @Param("stockCode") String stockCode, @Param("competitionId") Long competitionId);

    /**
     * 여러 주문 ID의 체결 내역을 한 번에 조회 (성능 최적화)
     */
    List<Execution> findByOrderIdInOrderByExecIdDesc(List<Long> orderIds);

}