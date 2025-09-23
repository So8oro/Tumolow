package com.tumolow.repository;

import com.tumolow.dto.StockInfo;
import com.tumolow.exception.stock.StockException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

public class RankingRepositoryTest {

    private RankingRepository rankingRepository;

    private StockInfo stock1;
    private StockInfo stock2;
    private StockInfo stock3;
    private List<StockInfo> testRanking;

    @BeforeEach
    void setup() {
        Clock fixedClock = Clock.fixed(Instant.ofEpochMilli(1000000L), ZoneId.of("Asia/Seoul"));
        rankingRepository = new RankingRepository(fixedClock);

        stock1 = StockInfo.builder()
                .stockCode("005930") // 삼성전자
                .price(75000L)
                .high(76500L)
                .low(74200L)
                .open(75200L)
                .standard(74800L)
                .change(200L)
                .changeRate(0.27)
                .volume(8500000L)
                .amount(637500000000L) // 거래대금 최대
                .baseTime(1000000L)
                .build();

        stock2 = StockInfo.builder()
                .stockCode("000660") // SK하이닉스
                .price(125000L)
                .high(127000L)
                .low(123500L)
                .open(124000L)
                .standard(120000L)
                .change(5000L)
                .changeRate(4.17) // 상승률 최대
                .volume(15000000L) // 거래량 최대
                .amount(187500000000L)
                .baseTime(1000000L)
                .build();

        stock3 = StockInfo.builder()
                .stockCode("035420") // NAVER
                .price(180000L)
                .high(182000L)
                .low(178000L)
                .open(181000L)
                .standard(185000L)
                .change(-5000L)
                .changeRate(-2.70) // 하락률 최대
                .volume(2300000L)
                .amount(414000000000L)
                .baseTime(1000000L)
                .build();

        // 각 랭킹별로 정렬된 리스트를 미리 준비
        testRanking = Arrays.asList(stock1, stock2, stock3);
    }

    @Test
    @DisplayName("스냅샷 인덱스 교체 테스트")
    void swapActiveSnapshot_ShouldChangeActiveSnapshotIndex() {
        // Given
        int initialActiveIndex = 0;

        // When
        rankingRepository.swapActiveSnapshot();

        // Then
        long baseTime = rankingRepository.findBaseTime();
        assertThat(baseTime).isEqualTo(1000000L);
    }

    @Test
    @DisplayName("거래대금 랭킹 저장 및 조회 테스트")
    void saveAndFindAmountRanking_ShouldWorkCorrectly() {
        // Given - 거래대금 순으로 정렬된 리스트: 삼성전자(637조) > NAVER(414조) > SK하이닉스(187조)
        List<StockInfo> amountRanking = Arrays.asList(stock1, stock3, stock2); // 삼성전자, NAVER, SK하이닉스 순
        rankingRepository.saveAmountRanking(amountRanking);

        // When
        rankingRepository.swapActiveSnapshot();
        List<StockInfo> result = rankingRepository.findTopStocksByAmount();

        // Then
        assertThat(result).hasSize(3);
        assertThat(result.get(0).getStockCode()).isEqualTo("005930"); // 삼성전자
        assertThat(result.get(1).getStockCode()).isEqualTo("035420"); // NAVER
        assertThat(result.get(2).getStockCode()).isEqualTo("000660"); // SK하이닉스
    }

    @Test
    @DisplayName("거래량 랭킹 저장 및 조회 테스트")
    void saveAndFindVolumeRanking_ShouldWorkCorrectly() {
        // Given - 거래량 순으로 정렬된 리스트: SK하이닉스(1500만) > 삼성전자(850만) > NAVER(230만)
        List<StockInfo> volumeRanking = Arrays.asList(stock2, stock1, stock3); // SK하이닉스, 삼성전자, NAVER 순
        rankingRepository.saveVolumeRanking(volumeRanking);

        // When
        rankingRepository.swapActiveSnapshot();
        List<StockInfo> result = rankingRepository.findTopStocksByVolume();

        // Then
        assertThat(result).hasSize(3);
        assertThat(result.get(0).getStockCode()).isEqualTo("000660"); // SK하이닉스
        assertThat(result.get(1).getStockCode()).isEqualTo("005930"); // 삼성전자
        assertThat(result.get(2).getStockCode()).isEqualTo("035420"); // NAVER
    }

    @Test
    @DisplayName("상승률 랭킹 저장 및 조회 테스트")
    void saveAndFindGainersRanking_ShouldWorkCorrectly() {
        // Given - 상승률 순으로 정렬된 리스트: SK하이닉스(4.17%) > 삼성전자(0.27%) > NAVER(-2.70%)
        List<StockInfo> gainersRanking = Arrays.asList(stock2, stock1, stock3); // SK하이닉스, 삼성전자, NAVER 순
        rankingRepository.saveGainersRanking(gainersRanking);

        // When
        rankingRepository.swapActiveSnapshot();
        List<StockInfo> result = rankingRepository.findTopStocksByGainers();

        // Then
        assertThat(result).hasSize(3);
        assertThat(result.get(0).getStockCode()).isEqualTo("000660"); // SK하이닉스
        assertThat(result.get(1).getStockCode()).isEqualTo("005930"); // 삼성전자
        assertThat(result.get(2).getStockCode()).isEqualTo("035420"); // NAVER
    }

    @Test
    @DisplayName("하락률 랭킹 저장 및 조회 테스트")
    void saveAndFindLosersRanking_ShouldWorkCorrectly() {
        // Given - 하락률 순으로 정렬된 리스트: NAVER(-2.70%) > 삼성전자(0.27%) > SK하이닉스(4.17%)
        List<StockInfo> losersRanking = Arrays.asList(stock3, stock1, stock2); // NAVER, 삼성전자, SK하이닉스 순
        rankingRepository.saveLosersRanking(losersRanking);

        // When
        rankingRepository.swapActiveSnapshot();
        List<StockInfo> result = rankingRepository.findTopStocksByLosers();

        // Then
        assertThat(result).hasSize(3);
        assertThat(result.get(0).getStockCode()).isEqualTo("035420"); // NAVER
        assertThat(result.get(1).getStockCode()).isEqualTo("005930"); // 삼성전자
        assertThat(result.get(2).getStockCode()).isEqualTo("000660"); // SK하이닉스
    }

    @Test
    @DisplayName("빈 랭킹 조회 시 예외 발생 테스트")
    void findTopStocksByAmount_WhenEmpty_ShouldThrowException() {
        // Given - 초기 상태에서 랭킹이 비어있음

        // When & Then
        assertThatThrownBy(() -> rankingRepository.findTopStocksByAmount())
                .isInstanceOf(StockException.class);
    }

    @Test
    @DisplayName("빈 거래량 랭킹 조회 시 예외 발생 테스트")
    void findTopStocksByVolume_WhenEmpty_ShouldThrowException() {
        // Given - 초기 상태에서 랭킹이 비어있음

        // When & Then
        assertThatThrownBy(() -> rankingRepository.findTopStocksByVolume())
                .isInstanceOf(StockException.class);
    }

    @Test
    @DisplayName("빈 상승률 랭킹 조회 시 예외 발생 테스트")
    void findTopStocksByGainers_WhenEmpty_ShouldThrowException() {
        // Given - 초기 상태에서 랭킹이 비어있음

        // When & Then
        assertThatThrownBy(() -> rankingRepository.findTopStocksByGainers())
                .isInstanceOf(StockException.class);
    }

    @Test
    @DisplayName("빈 하락률 랭킹 조회 시 예외 발생 테스트")
    void findTopStocksByLosers_WhenEmpty_ShouldThrowException() {
        // Given - 초기 상태에서 랭킹이 비어있음

        // When & Then
        assertThatThrownBy(() -> rankingRepository.findTopStocksByLosers())
                .isInstanceOf(StockException.class);
    }

    @Test
    @DisplayName("기본 시간 조회 테스트")
    void findBaseTime_ShouldReturnCorrectTime() {
        // Given
        rankingRepository.swapActiveSnapshot();

        // When
        long baseTime = rankingRepository.findBaseTime();

        // Then
        assertThat(baseTime).isEqualTo(1000000L);
    }

    @Test
    @DisplayName("반환되는 리스트가 원본과 독립적인지 테스트")
    void findTopStocks_ShouldReturnIndependentList() {
        // Given
        List<StockInfo> amountRanking = Arrays.asList(stock1, stock3, stock2); // 거래대금 순 정렬
        rankingRepository.saveAmountRanking(amountRanking);
        rankingRepository.swapActiveSnapshot();

        // When
        List<StockInfo> result1 = rankingRepository.findTopStocksByAmount();
        List<StockInfo> result2 = rankingRepository.findTopStocksByAmount();

        // Then
        assertThat(result1).isNotSameAs(result2); // 다른 인스턴스
        assertThat(result1).isEqualTo(result2); // 하지만 같은 데이터
        assertThat(result1.get(0).getStockCode()).isEqualTo("005930"); // 삼성전자가 1위
    }

    @Test
    @DisplayName("스냅샷 이중 교체 테스트")
    void doubleSwapActiveSnapshot_ShouldReturnToOriginalState() {
        // Given
        rankingRepository.saveAmountRanking(testRanking);
        rankingRepository.swapActiveSnapshot();

        // When
        List<StockInfo> afterFirstSwap = rankingRepository.findTopStocksByAmount();
        rankingRepository.swapActiveSnapshot();

        // Then
        assertThatThrownBy(() -> rankingRepository.findTopStocksByAmount())
                .isInstanceOf(StockException.class);
    }
}
