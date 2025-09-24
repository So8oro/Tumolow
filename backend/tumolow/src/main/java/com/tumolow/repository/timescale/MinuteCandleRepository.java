package com.tumolow.repository.timescale;

import com.tumolow.entity.CandleId;
import com.tumolow.entity.MinuteCandle;
import java.time.ZonedDateTime;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MinuteCandleRepository extends JpaRepository<MinuteCandle, CandleId> {

    /**
     * TimescaleDB 최적화: time 컬럼을 첫 번째 조건으로 사용하여 파티션 프루닝 활용
     */
    @Query(value = """
            SELECT * FROM minute_candles
            WHERE time >= :from AND time <= :to AND stock_code = :stockCode
            ORDER BY time ASC
            """, nativeQuery = true)
    List<MinuteCandle> findByTimeRangeAndStockCode(
            @Param("from") ZonedDateTime from,
            @Param("to") ZonedDateTime to,
            @Param("stockCode") String stockCode);

    /**
     * TimescaleDB 최적화: 최신 데이터 조회 시 LIMIT을 활용하여 성능 향상
     */
    @Query(value = """
            SELECT * FROM minute_candles
            WHERE stock_code = :stockCode
            ORDER BY time DESC
            LIMIT :limit
            """, nativeQuery = true)
    List<MinuteCandle> findTopNByStockCodeOrderByTimeDesc(
            @Param("stockCode") String stockCode,
            @Param("limit") int limit);

    /**
     * TimescaleDB 최적화: 시간 범위 + 개수 제한으로 대량 데이터 처리 최적화
     */
    @Query(value = """
            SELECT * FROM minute_candles
            WHERE time >= :from AND time <= :to
            AND stock_code = :stockCode
            AND (EXTRACT(HOUR FROM time) BETWEEN 0 AND 5
            OR (EXTRACT(HOUR FROM time) = 6 AND EXTRACT(MINUTE FROM time)= 0))
            LIMIT :limit
            """, nativeQuery = true)
    List<MinuteCandle> findByTimeRangeAndStockCodeWithLimit(
            @Param("from") ZonedDateTime from,
            @Param("to") ZonedDateTime to,
            @Param("stockCode") String stockCode,
            @Param("limit") int limit);

    /**
     * TimescaleDB 최적화: 페이징 지원으로 대량 데이터 스트리밍 처리
     */
    @Query(value = """
            SELECT * FROM minute_candles
            WHERE time >= :from AND time <= :to AND stock_code = :stockCode
            ORDER BY time ASC
            """,
            countQuery = """
                    SELECT COUNT(*) FROM minute_candles
                    WHERE time >= :from AND time <= :to AND stock_code = :stockCode
                    """,
            nativeQuery = true)
    List<MinuteCandle> findByTimeRangeAndStockCodeWithPaging(
            @Param("from") ZonedDateTime from,
            @Param("to") ZonedDateTime to,
            @Param("stockCode") String stockCode,
            Pageable pageable);

    /**
     * 여러 종목 동시 조회 (배치 처리)
     */
    @Query(value = """
            SELECT * FROM minute_candles
            WHERE time >= :from AND time <= :to AND stock_code IN (:stockCodes)
            ORDER BY time ASC, stock_code ASC
            """, nativeQuery = true)
    List<MinuteCandle> findByTimeRangeAndStockCodes(
            @Param("from") ZonedDateTime from,
            @Param("to") ZonedDateTime to,
            @Param("stockCodes") List<String> stockCodes);

    /**
     * 특정 시간과 종목 코드로 데이터 존재 여부 확인 TimescaleDB 최적화: time 컬럼을 우선 조건으로 사용하여 파티션 프루닝 활용
     */
    @Query(value = """
            SELECT EXISTS(
                SELECT 1 FROM minute_candles
                WHERE time = :time AND stock_code = :stockCode
            )
            """, nativeQuery = true)
    boolean existsByTimeAndStockCode(
            @Param("time") ZonedDateTime time,
            @Param("stockCode") String stockCode);
}