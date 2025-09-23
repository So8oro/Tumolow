package com.tumolow.repository.timescale;

import com.tumolow.entity.DailyCandleId;
import com.tumolow.entity.MonthlyCandle;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MonthlyCandleRepository extends JpaRepository<MonthlyCandle, DailyCandleId> {

    /**
     * TimescaleDB 최적화: time 컬럼을 첫 번째 조건으로 사용하여 파티션 프루닝 활용
     */
    @Query(value = """
            SELECT * FROM monthly_candles
            WHERE time >= :from AND time <= :to AND stock_code = :stockCode
            ORDER BY time ASC
            """, nativeQuery = true)
    List<MonthlyCandle> findByTimeRangeAndStockCode(
            @Param("from") LocalDate from,
            @Param("to") LocalDate to,
            @Param("stockCode") String stockCode);

    /**
     * TimescaleDB 최적화: 최신 데이터 조회 시 LIMIT을 활용하여 성능 향상
     */
    @Query(value = """
            SELECT * FROM monthly_candles
            WHERE stock_code = :stockCode
            ORDER BY time DESC
            LIMIT :limit
            """, nativeQuery = true)
    List<MonthlyCandle> findTopNByStockCodeOrderByTimeDesc(
            @Param("stockCode") String stockCode,
            @Param("limit") int limit);

    /**
     * TimescaleDB 최적화: 시간 범위 + 개수 제한으로 대량 데이터 처리 최적화
     */
    @Query(value = """
            SELECT * FROM monthly_candles
            WHERE time >= :from AND time <= :to AND stock_code = :stockCode
            ORDER BY time ASC
            LIMIT :limit
            """, nativeQuery = true)
    List<MonthlyCandle> findByTimeRangeAndStockCodeWithLimit(
            @Param("from") LocalDate from,
            @Param("to") LocalDate to,
            @Param("stockCode") String stockCode,
            @Param("limit") int limit);

    /**
     * TimescaleDB 최적화: 페이징 지원으로 대량 데이터 스트리밍 처리
     */
    @Query(value = """
            SELECT * FROM monthly_candles
            WHERE time >= :from AND time <= :to AND stock_code = :stockCode
            ORDER BY time ASC
            """,
            countQuery = """
                    SELECT COUNT(*) FROM monthly_candles
                    WHERE time >= :from AND time <= :to AND stock_code = :stockCode
                    """,
            nativeQuery = true)
    List<MonthlyCandle> findByTimeRangeAndStockCodeWithPaging(
            @Param("from") LocalDate from,
            @Param("to") LocalDate to,
            @Param("stockCode") String stockCode,
            Pageable pageable);

    /**
     * 여러 종목 동시 조회 (배치 처리)
     */
    @Query(value = """
            SELECT * FROM monthly_candles
            WHERE time >= :from AND time <= :to AND stock_code IN (:stockCodes)
            ORDER BY time ASC, stock_code ASC
            """, nativeQuery = true)
    List<MonthlyCandle> findByTimeRangeAndStockCodes(
            @Param("from") LocalDate from,
            @Param("to") LocalDate to,
            @Param("stockCodes") List<String> stockCodes);
}