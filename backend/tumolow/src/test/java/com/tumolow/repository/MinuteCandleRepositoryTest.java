//package com.tumolow.repository;
//
//import static org.assertj.core.api.Assertions.assertThat;
//
//import com.tumolow.entity.MinuteCandle;
//import com.tumolow.repository.timescale.MinuteCandleRepository;
//import java.time.ZoneId;
//import java.time.ZonedDateTime;
//import java.util.Arrays;
//import java.util.List;
//import org.junit.jupiter.api.BeforeEach;
//import org.junit.jupiter.api.DisplayName;
//import org.junit.jupiter.api.Test;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
//import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
//import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
//import org.springframework.data.domain.PageRequest;
//import org.springframework.data.domain.Pageable;
//import org.springframework.test.context.ActiveProfiles;
//
//@DataJpaTest
//@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
//@ActiveProfiles("test")
//public class MinuteCandleRepositoryTest {
//
//    @Autowired
//    private TestEntityManager entityManager;
//
//    @Autowired
//    private MinuteCandleRepository minuteCandleRepository;
//
//    private final ZoneId SEOUL_ZONE = ZoneId.of("Asia/Seoul");
//    private final String TEST_STOCK_CODE = "005930";
//    private final String TEST_STOCK_CODE_2 = "000660";
//
//    private MinuteCandle candle1;
//    private MinuteCandle candle2;
//    private MinuteCandle candle3;
//
//    @BeforeEach
//    void setUp() {
//        ZonedDateTime baseTime = ZonedDateTime.now(SEOUL_ZONE);
//
//        candle1 = MinuteCandle.builder()
//                .time(baseTime.minusMinutes(2))
//                .stockCode(TEST_STOCK_CODE)
//                .open(70000L)
//                .high(71000L)
//                .low(69000L)
//                .close(70500L)
//                .volume(1000L)
//                .build();
//
//        candle2 = MinuteCandle.builder()
//                .time(baseTime.minusMinutes(1))
//                .stockCode(TEST_STOCK_CODE)
//                .open(70500L)
//                .high(71500L)
//                .low(70000L)
//                .close(71000L)
//                .volume(1500L)
//                .build();
//
//        candle3 = MinuteCandle.builder()
//                .time(baseTime.minusMinutes(1))
//                .stockCode(TEST_STOCK_CODE_2)
//                .open(50000L)
//                .high(51000L)
//                .low(49000L)
//                .close(50500L)
//                .volume(2000L)
//                .build();
//
//        entityManager.persistAndFlush(candle1);
//        entityManager.persistAndFlush(candle2);
//        entityManager.persistAndFlush(candle3);
//    }
//
//    @Test
//    @DisplayName("시간 범위와 종목 코드로 분봉 데이터를 조회할 수 있어야 한다")
//    void should_find_by_time_range_and_stock_code() {
//        // Given
//        ZonedDateTime from = candle1.getTime().minusMinutes(1);
//        ZonedDateTime to = candle2.getTime().plusMinutes(1);
//
//        // When
//        List<MinuteCandle> result = minuteCandleRepository.findByTimeRangeAndStockCode(from, to, TEST_STOCK_CODE);
//
//        // Then
//        assertThat(result).hasSize(2);
//        assertThat(result).allMatch(candle -> candle.getStockCode().equals(TEST_STOCK_CODE));
//
//        // 시간 순서대로 정렬되어 있는지 확인
//        assertThat(result.get(0).getTime()).isBefore(result.get(1).getTime());
//
//        // 다른 필드들로 검증
//        assertThat(result.get(0).getOpen()).isEqualTo(70000L);
//        assertThat(result.get(1).getOpen()).isEqualTo(70500L);
//    }
//
//    @Test
//    @DisplayName("특정 종목의 최신 N개 데이터를 시간 역순으로 조회할 수 있어야 한다")
//    void should_find_top_n_by_stock_code_order_by_time_desc() {
//        // When
//        List<MinuteCandle> result = minuteCandleRepository.findTopNByStockCodeOrderByTimeDesc(TEST_STOCK_CODE, 1);
//
//        // Then
//        assertThat(result).hasSize(1);
//        assertThat(result.get(0).getStockCode()).isEqualTo(TEST_STOCK_CODE);
//        assertThat(result.get(0).getOpen()).isEqualTo(70500L); // candle2의 open 값으로 검증 (최신 데이터)
//    }
//
//    @Test
//    @DisplayName("시간 범위와 종목 코드로 제한된 개수의 분봉 데이터를 조회할 수 있어야 한다")
//    void should_find_by_time_range_and_stock_code_with_limit() {
//        // Given
//        ZonedDateTime from = candle1.getTime().minusMinutes(1);
//        ZonedDateTime to = candle2.getTime().plusMinutes(1);
//
//        // When
//        List<MinuteCandle> result = minuteCandleRepository.findByTimeRangeAndStockCodeWithLimit(from, to,
//                TEST_STOCK_CODE, 1);
//
//        // Then
//        assertThat(result).hasSize(1);
//        assertThat(result.get(0).getStockCode()).isEqualTo(TEST_STOCK_CODE);
//        assertThat(result.get(0).getOpen()).isEqualTo(70000L); // candle1의 open 값으로 검증
//    }
//
//    @Test
//    @DisplayName("페이징을 사용하여 시간 범위와 종목 코드로 분봉 데이터를 조회할 수 있어야 한다")
//    void should_find_by_time_range_and_stock_code_with_paging() {
//        // Given
//        ZonedDateTime from = candle1.getTime().minusMinutes(1);
//        ZonedDateTime to = candle2.getTime().plusMinutes(1);
//        Pageable pageable = PageRequest.of(0, 1);
//
//        // When
//        List<MinuteCandle> result = minuteCandleRepository.findByTimeRangeAndStockCodeWithPaging(from, to,
//                TEST_STOCK_CODE, pageable);
//
//        // Then
//        assertThat(result).hasSize(1);
//        assertThat(result.get(0).getStockCode()).isEqualTo(TEST_STOCK_CODE);
//        assertThat(result.get(0).getOpen()).isEqualTo(70000L); // candle1의 open 값으로 검증
//    }
//
//    @Test
//    @DisplayName("여러 종목의 분봉 데이터를 동시에 조회할 수 있어야 한다")
//    void should_find_by_time_range_and_stock_codes() {
//        // Given
//        ZonedDateTime from = candle1.getTime().minusMinutes(1);
//        ZonedDateTime to = candle3.getTime().plusMinutes(1);
//        List<String> stockCodes = Arrays.asList(TEST_STOCK_CODE, TEST_STOCK_CODE_2);
//
//        // When
//        List<MinuteCandle> result = minuteCandleRepository.findByTimeRangeAndStockCodes(from, to, stockCodes);
//
//        // Then
//        assertThat(result).hasSize(3);
//        assertThat(result).extracting(MinuteCandle::getStockCode)
//                .containsExactlyInAnyOrder(TEST_STOCK_CODE, TEST_STOCK_CODE, TEST_STOCK_CODE_2);
//    }
//
//    @Test
//    @DisplayName("특정 시간과 종목 코드로 데이터 존재 여부를 확인할 수 있어야 한다")
//    void should_check_exists_by_time_and_stock_code() {
//        // When & Then
//        boolean exists = minuteCandleRepository.existsByTimeAndStockCode(candle1.getTime(), TEST_STOCK_CODE);
//        assertThat(exists).isTrue();
//
//        boolean notExists = minuteCandleRepository.existsByTimeAndStockCode(
//                ZonedDateTime.now(SEOUL_ZONE).plusHours(1), TEST_STOCK_CODE);
//        assertThat(notExists).isFalse();
//    }
//
//    @Test
//    @DisplayName("존재하지 않는 종목 코드로 조회 시 빈 리스트를 반환해야 한다")
//    void should_return_empty_list_for_non_existent_stock_code() {
//        // Given
//        ZonedDateTime from = candle1.getTime().minusMinutes(1);
//        ZonedDateTime to = candle2.getTime().plusMinutes(1);
//
//        // When
//        List<MinuteCandle> result = minuteCandleRepository.findByTimeRangeAndStockCode(from, to, "INVALID");
//
//        // Then
//        assertThat(result).isEmpty();
//    }
//
//    @Test
//    @DisplayName("시간 범위를 벗어난 조회 시 빈 리스트를 반환해야 한다")
//    void should_return_empty_list_for_out_of_range_time() {
//        // Given
//        ZonedDateTime from = candle1.getTime().plusHours(1);
//        ZonedDateTime to = candle1.getTime().plusHours(2);
//
//        // When
//        List<MinuteCandle> result = minuteCandleRepository.findByTimeRangeAndStockCode(from, to, TEST_STOCK_CODE);
//
//        // Then
//        assertThat(result).isEmpty();
//    }
//}