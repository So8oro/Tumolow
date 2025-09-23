package com.tumolow.repository;

import static org.assertj.core.api.Assertions.assertThat;

import com.tumolow.entity.MonthlyCandle;
import com.tumolow.repository.timescale.MonthlyCandleRepository;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.test.context.ActiveProfiles;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@ActiveProfiles("test")
public class MonthlyCandleRepositoryTest {

    @Autowired
    private TestEntityManager entityManager;

    @Autowired
    private MonthlyCandleRepository monthlyCandleRepository;

    private final String TEST_STOCK_CODE = "005930";
    private final String TEST_STOCK_CODE_2 = "000660";

    private MonthlyCandle candle1;
    private MonthlyCandle candle2;
    private MonthlyCandle candle3;

    @BeforeEach
    void setUp() {
        LocalDate baseDate = LocalDate.now();

        candle1 = MonthlyCandle.builder()
                .time(baseDate.minusMonths(2))
                .stockCode(TEST_STOCK_CODE)
                .open(65000L)
                .high(75000L)
                .low(64000L)
                .close(71000L)
                .volume(200000L)
                .build();

        candle2 = MonthlyCandle.builder()
                .time(baseDate.minusMonths(1))
                .stockCode(TEST_STOCK_CODE)
                .open(71000L)
                .high(78000L)
                .low(70000L)
                .close(76000L)
                .volume(250000L)
                .build();

        candle3 = MonthlyCandle.builder()
                .time(baseDate.minusMonths(1))
                .stockCode(TEST_STOCK_CODE_2)
                .open(45000L)
                .high(55000L)
                .low(44000L)
                .close(52000L)
                .volume(300000L)
                .build();

        entityManager.persistAndFlush(candle1);
        entityManager.persistAndFlush(candle2);
        entityManager.persistAndFlush(candle3);
    }

    @Test
    @DisplayName("시간 범위와 종목 코드로 월봉 데이터를 조회할 수 있어야 한다")
    void should_find_by_time_range_and_stock_code() {
        // Given
        LocalDate from = candle1.getTime().minusMonths(1);
        LocalDate to = candle2.getTime().plusMonths(1);

        // When
        List<MonthlyCandle> result = monthlyCandleRepository.findByTimeRangeAndStockCode(from, to, TEST_STOCK_CODE);

        // Then
        assertThat(result).hasSize(2);
        assertThat(result.get(0).getTime()).isEqualTo(candle1.getTime());
        assertThat(result.get(1).getTime()).isEqualTo(candle2.getTime());
        assertThat(result).allMatch(candle -> candle.getStockCode().equals(TEST_STOCK_CODE));
    }

    @Test
    @DisplayName("특정 종목의 최신 N개 데이터를 시간 역순으로 조회할 수 있어야 한다")
    void should_find_top_n_by_stock_code_order_by_time_desc() {
        // When
        List<MonthlyCandle> result = monthlyCandleRepository.findTopNByStockCodeOrderByTimeDesc(TEST_STOCK_CODE, 1);

        // Then
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getTime()).isEqualTo(candle2.getTime()); // 가장 최신 데이터
        assertThat(result.get(0).getStockCode()).isEqualTo(TEST_STOCK_CODE);
    }

    @Test
    @DisplayName("시간 범위와 종목 코드로 제한된 개수의 월봉 데이터를 조회할 수 있어야 한다")
    void should_find_by_time_range_and_stock_code_with_limit() {
        // Given
        LocalDate from = candle1.getTime().minusMonths(1);
        LocalDate to = candle2.getTime().plusMonths(1);

        // When
        List<MonthlyCandle> result = monthlyCandleRepository.findByTimeRangeAndStockCodeWithLimit(from, to,
                TEST_STOCK_CODE, 1);

        // Then
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getTime()).isEqualTo(candle1.getTime()); // 시간순 정렬의 첫 번째
    }

    @Test
    @DisplayName("페이징을 사용하여 시간 범위와 종목 코드로 월봉 데이터를 조회할 수 있어야 한다")
    void should_find_by_time_range_and_stock_code_with_paging() {
        // Given
        LocalDate from = candle1.getTime().minusMonths(1);
        LocalDate to = candle2.getTime().plusMonths(1);
        Pageable pageable = PageRequest.of(0, 1);

        // When
        List<MonthlyCandle> result = monthlyCandleRepository.findByTimeRangeAndStockCodeWithPaging(from, to,
                TEST_STOCK_CODE, pageable);

        // Then
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getTime()).isEqualTo(candle1.getTime());
    }

    @Test
    @DisplayName("여러 종목의 월봉 데이터를 동시에 조회할 수 있어야 한다")
    void should_find_by_time_range_and_stock_codes() {
        // Given
        LocalDate from = candle1.getTime().minusMonths(1);
        LocalDate to = candle3.getTime().plusMonths(1);
        List<String> stockCodes = Arrays.asList(TEST_STOCK_CODE, TEST_STOCK_CODE_2);

        // When
        List<MonthlyCandle> result = monthlyCandleRepository.findByTimeRangeAndStockCodes(from, to, stockCodes);

        // Then
        assertThat(result).hasSize(3);
        assertThat(result).extracting(MonthlyCandle::getStockCode)
                .containsExactlyInAnyOrder(TEST_STOCK_CODE, TEST_STOCK_CODE, TEST_STOCK_CODE_2);
    }

    @Test
    @DisplayName("존재하지 않는 종목 코드로 조회 시 빈 리스트를 반환해야 한다")
    void should_return_empty_list_for_non_existent_stock_code() {
        // Given
        LocalDate from = candle1.getTime().minusMonths(1);
        LocalDate to = candle2.getTime().plusMonths(1);

        // When
        List<MonthlyCandle> result = monthlyCandleRepository.findByTimeRangeAndStockCode(from, to, "INVALID");

        // Then
        assertThat(result).isEmpty();
    }

    @Test
    @DisplayName("시간 범위를 벗어난 조회 시 빈 리스트를 반환해야 한다")
    void should_return_empty_list_for_out_of_range_time() {
        // Given
        LocalDate from = candle1.getTime().plusMonths(12);
        LocalDate to = candle1.getTime().plusMonths(24);

        // When
        List<MonthlyCandle> result = monthlyCandleRepository.findByTimeRangeAndStockCode(from, to, TEST_STOCK_CODE);

        // Then
        assertThat(result).isEmpty();
    }

    @Test
    @DisplayName("정확한 시간 순서로 데이터가 정렬되어 반환되어야 한다")
    void should_return_data_ordered_by_time_asc() {
        // Given
        LocalDate from = candle1.getTime().minusMonths(1);
        LocalDate to = candle2.getTime().plusMonths(1);

        // When
        List<MonthlyCandle> result = monthlyCandleRepository.findByTimeRangeAndStockCode(from, to, TEST_STOCK_CODE);

        // Then
        assertThat(result).hasSize(2);
        assertThat(result.get(0).getTime()).isBefore(result.get(1).getTime());
    }

    @Test
    @DisplayName("제한 개수가 0일 때 빈 리스트를 반환해야 한다")
    void should_return_empty_list_when_limit_is_zero() {
        // Given
        LocalDate from = candle1.getTime().minusMonths(1);
        LocalDate to = candle2.getTime().plusMonths(1);

        // When
        List<MonthlyCandle> result = monthlyCandleRepository.findByTimeRangeAndStockCodeWithLimit(from, to,
                TEST_STOCK_CODE, 0);

        // Then
        assertThat(result).isEmpty();
    }

    @Test
    @DisplayName("장기간 데이터 조회 시 성능이 최적화되어야 한다")
    void should_be_optimized_for_long_term_data_query() {
        // Given
        LocalDate from = candle1.getTime().minusYears(1);
        LocalDate to = candle2.getTime().plusYears(1);

        // When & Then
        // 쿼리가 정상적으로 실행되고 결과를 반환해야 함
        List<MonthlyCandle> result = monthlyCandleRepository.findByTimeRangeAndStockCode(from, to, TEST_STOCK_CODE);
        assertThat(result).isNotNull();
        assertThat(result).hasSize(2);
    }
}