package com.tumolow.service;

import com.tumolow.dto.StockInfo;
import com.tumolow.exception.stock.StockException;
import com.tumolow.repository.RankingRepository;
import com.tumolow.repository.StockInfoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class RankingServiceTest {

    private RankingRepository rankingRepository;
    private StockInfoRepository stockInfoRepository;
    private RankingService rankingService;

    @BeforeEach
    void setUp() {
        // 기본적으로 시스템 기본 Clock 사용
        rankingRepository = new RankingRepository(Clock.systemDefaultZone());
        stockInfoRepository = new StockInfoRepository();
        rankingService = new RankingService(rankingRepository, stockInfoRepository);
    }

    @Test
    @DisplayName("거래대금 순으로 주식 랭킹을 조회한다")
    void getStockRanking_WithAmount_ShouldReturnAmountRanking() throws StockException {
        // Given - 섞인 순서로 입력
        List<StockInfo> testStocks = Arrays.asList(
                StockInfo.builder().stockCode("035420").amount(1_200_000L).build(),
                StockInfo.builder().stockCode("005930").amount(2_000_000L).build(),
                StockInfo.builder().stockCode("051910").amount(800_000L).build(),
                StockInfo.builder().stockCode("000660").amount(1_500_000L).build()
        );
        stockInfoRepository.upsertMultipleStockInfos(testStocks);

        // 스냅샷 업데이트
        rankingService.updateRankingSnapshot();

        // When
        List<StockInfo> result = rankingService.getStockRanking("amount");

        // Then
        assertEquals(4, result.size());
        assertEquals("005930", result.get(0).getStockCode()); // 2_000_000L
        assertEquals("000660", result.get(1).getStockCode()); // 1_500_000L
        assertEquals("035420", result.get(2).getStockCode()); // 1_200_000L
        assertEquals("051910", result.get(3).getStockCode()); // 800_000L
    }

    @Test
    @DisplayName("거래량 순으로 주식 랭킹을 조회한다")
    void getStockRanking_WithVolume_ShouldReturnVolumeRanking() throws StockException {
        // Given - 섞인 순서로 입력
        List<StockInfo> testStocks = Arrays.asList(
                StockInfo.builder().stockCode("035420").volume(28_000L).build(),
                StockInfo.builder().stockCode("051910").volume(15_000L).build(),
                StockInfo.builder().stockCode("005930").volume(50_000L).build(),
                StockInfo.builder().stockCode("000660").volume(35_000L).build()
        );
        stockInfoRepository.upsertMultipleStockInfos(testStocks);

        // 스냅샷 업데이트
        rankingService.updateRankingSnapshot();

        // When
        List<StockInfo> result = rankingService.getStockRanking("volume");

        // Then
        assertEquals(4, result.size());
        assertEquals("005930", result.get(0).getStockCode()); // 50_000L
        assertEquals("000660", result.get(1).getStockCode()); // 35_000L
        assertEquals("035420", result.get(2).getStockCode()); // 28_000L
        assertEquals("051910", result.get(3).getStockCode()); // 15_000L
    }

    @Test
    @DisplayName("상승률 순으로 주식 랭킹을 조회한다")
    void getStockRanking_WithGainers_ShouldReturnGainersRanking() throws StockException {
        // Given - 섞인 순서로 입력
        List<StockInfo> testStocks = Arrays.asList(
                StockInfo.builder().stockCode("051910").changeRate(2.3).build(),
                StockInfo.builder().stockCode("005930").changeRate(8.5).build(),
                StockInfo.builder().stockCode("035420").changeRate(4.1).build(),
                StockInfo.builder().stockCode("000660").changeRate(6.2).build()
        );
        stockInfoRepository.upsertMultipleStockInfos(testStocks);

        // 스냅샷 업데이트
        rankingService.updateRankingSnapshot();

        // When
        List<StockInfo> result = rankingService.getStockRanking("gainers");

        // Then
        assertEquals(4, result.size());
        assertEquals("005930", result.get(0).getStockCode()); // 8.5
        assertEquals("000660", result.get(1).getStockCode()); // 6.2
        assertEquals("035420", result.get(2).getStockCode()); // 4.1
        assertEquals("051910", result.get(3).getStockCode()); // 2.3
    }

    @Test
    @DisplayName("하락률 순으로 주식 랭킹을 조회한다")
    void getStockRanking_WithLosers_ShouldReturnLosersRanking() throws StockException {
        // Given - 섞인 순서로 입력
        List<StockInfo> testStocks = Arrays.asList(
                StockInfo.builder().stockCode("051910").changeRate(-1.5).build(),
                StockInfo.builder().stockCode("005930").changeRate(-7.8).build(),
                StockInfo.builder().stockCode("035420").changeRate(-3.1).build(),
                StockInfo.builder().stockCode("000660").changeRate(-5.2).build()
        );
        stockInfoRepository.upsertMultipleStockInfos(testStocks);

        // 스냅샷 업데이트
        rankingService.updateRankingSnapshot();

        // When
        List<StockInfo> result = rankingService.getStockRanking("losers");

        // Then
        assertEquals(4, result.size());
        assertEquals("005930", result.get(0).getStockCode()); // -7.8
        assertEquals("000660", result.get(1).getStockCode()); // -5.2
        assertEquals("035420", result.get(2).getStockCode()); // -3.1
        assertEquals("051910", result.get(3).getStockCode()); // -1.5
    }

    @Test
    @DisplayName("잘못된 sortBy 파라미터로 요청하면 StockException을 던진다")
    void getStockRanking_WithInvalidSortBy_ShouldThrowStockException() {
        // Given
        String invalidSortBy = "invalid";

        // When & Then
        assertThrows(StockException.class, () -> {
            rankingService.getStockRanking(invalidSortBy);
        });
    }

    @Test
    @DisplayName("기준 시각을 조회한다")
    void getBaseTime_ShouldReturnBaseTime() {
        // Given
        List<StockInfo> testStocks = Arrays.asList(
                StockInfo.builder().stockCode("005930").amount(1_000_000L).build()
        );
        stockInfoRepository.upsertMultipleStockInfos(testStocks);

        long expectedBaseTime = 1_234_567_890L;
        Instant fixedInstant = Instant.ofEpochMilli(expectedBaseTime);
        Clock mockClock = mock(Clock.class);
        when(mockClock.withZone(ZoneId.of("Asia/Seoul"))).thenReturn(Clock.fixed(fixedInstant, ZoneId.of("Asia/Seoul")));

        // baseTime 테스트용으로 별도의 RankingRepository 생성
        RankingRepository testRankingRepository = new RankingRepository(mockClock);
        RankingService testRankingService = new RankingService(testRankingRepository, stockInfoRepository);

        // 스냅샷 업데이트 (baseTime 설정됨)
        testRankingService.updateRankingSnapshot();

        // When
        long result = testRankingService.getBaseTime();

        // Then
        assertEquals(expectedBaseTime, result);
    }

    // @Test
    // @DisplayName("랭킹 스냅샷을 업데이트하고 실제 데이터가 정렬되어 저장된다")
    // void updateRankingSnapshot_ShouldUpdateAndSortAllRankings() throws StockException {
    //     // Given - 섞인 순서로 입력하여 정렬 로직 테스트
    //     List<StockInfo> allStocks = Arrays.asList(
    //             StockInfo.builder()
    //                     .stockCode("035420")
    //                     .amount(1_200_000L)
    //                     .volume(28_000L)
    //                     .changeRate(4.1)
    //                     .build(),
    //             StockInfo.builder()
    //                     .stockCode("051910")
    //                     .amount(800_000L)
    //                     .volume(15_000L)
    //                     .changeRate(-1.8)
    //                     .build(),
    //             StockInfo.builder()
    //                     .stockCode("005930")
    //                     .amount(2_000_000L)
    //                     .volume(50_000L)
    //                     .changeRate(7.5)
    //                     .build(),
    //             StockInfo.builder()
    //                     .stockCode("000660")
    //                     .amount(1_500_000L)
    //                     .volume(35_000L)
    //                     .changeRate(-3.2)
    //                     .build()
    //     );
    //     stockInfoRepository.upsertMultipleStockInfos(allStocks);

    //     // When
    //     rankingService.updateRankingSnapshot();

    //     // Then - 실제 데이터가 정렬되어 저장되었는지 확인
    //     // 거래대금 순
    //     List<StockInfo> amountRanking = rankingService.getStockRanking("amount");
    //     assertEquals("005930", amountRanking.get(0).getStockCode());
    //     assertEquals("000660", amountRanking.get(1).getStockCode());
    //     assertEquals("035420", amountRanking.get(2).getStockCode());
    //     assertEquals("051910", amountRanking.get(3).getStockCode());

    //     // 거래량 순
    //     List<StockInfo> volumeRanking = rankingService.getStockRanking("volume");
    //     assertEquals("005930", volumeRanking.get(0).getStockCode());
    //     assertEquals("000660", volumeRanking.get(1).getStockCode());
    //     assertEquals("035420", volumeRanking.get(2).getStockCode());
    //     assertEquals("051910", volumeRanking.get(3).getStockCode());

    //     // 상승률 순 (양수만)
    //     List<StockInfo> gainersRanking = rankingService.getStockRanking("gainers");
    //     assertEquals(2, gainersRanking.size());
    //     assertEquals("005930", gainersRanking.get(0).getStockCode());
    //     assertEquals("035420", gainersRanking.get(1).getStockCode());

    //     // 하락률 순 (모든 데이터, 오름차순)
    //     List<StockInfo> losersRanking = rankingService.getStockRanking("losers");
    //     assertEquals(4, losersRanking.size());
    //     assertEquals("000660", losersRanking.get(0).getStockCode()); // -3.2
    //     assertEquals("051910", losersRanking.get(1).getStockCode()); // -1.8
    //     assertEquals("035420", losersRanking.get(2).getStockCode()); // 4.1
    //     assertEquals("005930", losersRanking.get(3).getStockCode()); // 7.5
    // }

    @Test
    @DisplayName("빈 리스트로 랭킹 스냅샷을 업데이트한다")
    void updateRankingSnapshot_WithEmptyList_ShouldStillUpdateSnapshot() {
        // Given
        // 비어있는 레포지토리 상태

        // When
        rankingService.updateRankingSnapshot();

        // Then - 빈 리스트로 조회하면 예외가 발생해야 함
        assertThrows(StockException.class, () -> {
            rankingService.getStockRanking("amount");
        });
        assertThrows(StockException.class, () -> {
            rankingService.getStockRanking("volume");
        });
        assertThrows(StockException.class, () -> {
            rankingService.getStockRanking("gainers");
        });
        assertThrows(StockException.class, () -> {
            rankingService.getStockRanking("losers");
        });
    }

    @Test
    @DisplayName("거래대금 기준으로 정렬한다 - null 값 제외하고 내림차순")
    void sortByAmount_ShouldSortByAmountDescending() throws StockException {
        // Given - 섞인 순서로 입력 (null 값 포함)
        List<StockInfo> allStocks = Arrays.asList(
                StockInfo.builder().stockCode("003").amount(null).volume(15_000L).changeRate(1.5).build(),
                StockInfo.builder().stockCode("005").amount(1_800_000L).volume(40_000L).changeRate(6.2).build(),
                StockInfo.builder().stockCode("001").amount(500_000L).volume(10_000L).changeRate(2.0).build(),
                StockInfo.builder().stockCode("004").amount(1_200_000L).volume(30_000L).changeRate(4.5).build(),
                StockInfo.builder().stockCode("002").amount(2_000_000L).volume(50_000L).changeRate(8.0).build()
        );
        stockInfoRepository.upsertMultipleStockInfos(allStocks);

        // When
        rankingService.updateRankingSnapshot();

        // Then
        List<StockInfo> result = rankingService.getStockRanking("amount");
        assertEquals(4, result.size()); // null 제외
        assertEquals("002", result.get(0).getStockCode()); // 2000000L
        assertEquals("005", result.get(1).getStockCode()); // 1800000L
        assertEquals("004", result.get(2).getStockCode()); // 1200000L
        assertEquals("001", result.get(3).getStockCode()); // 500000L
    }

    @Test
    @DisplayName("거래량 기준으로 정렬한다 - null 값 제외하고 내림차순")
    void sortByVolume_ShouldSortByVolumeDescending() throws StockException {
        // Given - 섞인 순서로 입력 (null 값 포함)
        List<StockInfo> allStocks = Arrays.asList(
                StockInfo.builder().stockCode("004").volume(null).amount(800_000L).changeRate(2.5).build(),
                StockInfo.builder().stockCode("003").volume(45_000L).amount(1_200_000L).changeRate(4.5).build(),
                StockInfo.builder().stockCode("001").volume(25_000L).amount(500_000L).changeRate(1.0).build(),
                StockInfo.builder().stockCode("005").volume(35_000L).amount(1_000_000L).changeRate(3.2).build(),
                StockInfo.builder().stockCode("002").volume(60_000L).amount(2_000_000L).changeRate(8.0).build()
        );
        stockInfoRepository.upsertMultipleStockInfos(allStocks);

        // When
        rankingService.updateRankingSnapshot();

        // Then
        List<StockInfo> result = rankingService.getStockRanking("volume");
        assertEquals(4, result.size()); // null 제외
        assertEquals("002", result.get(0).getStockCode()); // 60000L
        assertEquals("003", result.get(1).getStockCode()); // 45000L
        assertEquals("005", result.get(2).getStockCode()); // 35000L
        assertEquals("001", result.get(3).getStockCode()); // 25000L
    }

    // @Test
    // @DisplayName("상승률 기준으로 정렬한다 - 0 이상만 포함하고 내림차순")
    // void sortByGainers_ShouldSortByChangeRateDescendingPositiveOnly() throws StockException {
    //     // Given - 섞인 순서로 입력 (양수/음수 섮여서)
    //     List<StockInfo> allStocks = Arrays.asList(
    //             StockInfo.builder().stockCode("006").changeRate(4.1).build(),
    //             StockInfo.builder().stockCode("001").changeRate(-2.5).build(),
    //             StockInfo.builder().stockCode("004").changeRate(0.0).build(),
    //             StockInfo.builder().stockCode("002").changeRate(8.7).build(),
    //             StockInfo.builder().stockCode("007").changeRate(2.8).build(),
    //             StockInfo.builder().stockCode("005").changeRate(-1.2).build(),
    //             StockInfo.builder().stockCode("003").changeRate(6.3).build()
    //     );
    //     stockInfoRepository.upsertMultipleStockInfos(allStocks);

    //     // When
    //     rankingService.updateRankingSnapshot();

    //     // Then
    //     List<StockInfo> result = rankingService.getStockRanking("gainers");
    //     assertEquals(5, result.size()); // 0 이상만 포함
    //     assertEquals("002", result.get(0).getStockCode()); // 8.7
    //     assertEquals("003", result.get(1).getStockCode()); // 6.3
    //     assertEquals("006", result.get(2).getStockCode()); // 4.1
    //     assertEquals("007", result.get(3).getStockCode()); // 2.8
    // }

    // @Test
    // @DisplayName("하락률 기준으로 정렬한다 - 모든 데이터 포함하고 오름차순")
    // void sortByLosers_ShouldSortByChangeRateAscending() throws StockException {
    //     // Given - 섞인 순서로 입력 (양수/음수 섮여서)
    //     List<StockInfo> allStocks = Arrays.asList(
    //             StockInfo.builder().stockCode("006").changeRate(1.8).build(),
    //             StockInfo.builder().stockCode("002").changeRate(-8.2).build(),
    //             StockInfo.builder().stockCode("004").changeRate(0.0).build(),
    //             StockInfo.builder().stockCode("007").changeRate(-0.5).build(),
    //             StockInfo.builder().stockCode("001").changeRate(3.5).build(),
    //             StockInfo.builder().stockCode("005").changeRate(-5.7).build(),
    //             StockInfo.builder().stockCode("003").changeRate(-2.1).build()
    //     );
    //     stockInfoRepository.upsertMultipleStockInfos(allStocks);

    //     // When
    //     rankingService.updateRankingSnapshot();

    //     // Then
    //     List<StockInfo> result = rankingService.getStockRanking("losers");
    //     assertEquals(7, result.size()); // 모든 데이터 포함
    //     assertEquals("002", result.get(0).getStockCode()); // -8.2
    //     assertEquals("005", result.get(1).getStockCode()); // -5.7
    //     assertEquals("003", result.get(2).getStockCode()); // -2.1
    //     assertEquals("007", result.get(3).getStockCode()); // -0.5
    // }
}
