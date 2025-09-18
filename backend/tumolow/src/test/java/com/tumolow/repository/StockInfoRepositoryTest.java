package com.tumolow.repository;

import com.tumolow.dto.StockInfo;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.*;

@ExtendWith(MockitoExtension.class)
public class StockInfoRepositoryTest {

    @InjectMocks
    private StockInfoRepository stockInfoRepository;

    private StockInfo samsungStock;
    private StockInfo skStock;

    @BeforeEach
    void setUp() {
        // 테스트용 기본 데이터 생성
        samsungStock = StockInfo.builder().stockCode("005930").price(70000L).high(72000L).low(69000L).open(71000L).standard(68000L).change(2000L).changeRate(2.94).volume(100000L).amount(7000000000L).build(); // 삼성전자
        skStock = StockInfo.builder().stockCode("000660").price(80000L).high(82000L).low(78000L).open(79000L).standard(77000L).change(3000L).changeRate(3.90).volume(50000L).amount(4000000000L).build(); // SK하이닉스
    }

    @Test
    @DisplayName("주식 정보 단건 저장 및 조회 테스트")
    void insertAndFindStockByStockCode() {
        stockInfoRepository.upsertStockInfo(samsungStock);

        Optional<StockInfo> found = stockInfoRepository.findByStockCode("005930");
        assertTrue(found.isPresent());

        StockInfo result = found.get();
        assertEquals(samsungStock.getStockCode(), result.getStockCode());
        assertEquals(samsungStock.getPrice(), result.getPrice());
        assertEquals(samsungStock.getHigh(), result.getHigh());
        assertEquals(samsungStock.getLow(), result.getLow());
        assertEquals(samsungStock.getOpen(), result.getOpen());
        assertEquals(samsungStock.getStandard(), result.getStandard());
        assertEquals(samsungStock.getChange(), result.getChange());
        assertEquals(samsungStock.getChangeRate(), result.getChangeRate());
        assertEquals(samsungStock.getVolume(), result.getVolume());
        assertEquals(samsungStock.getAmount(), result.getAmount());

    }

    @Test
    @DisplayName("주식 정보 복수건 리스트 저장 및 조회 테스트")
    void insertMultipleStockOfListAndFindAll() {
        String invaildStockCode = "this is not a stockCode";
        // when

        List<StockInfo> list = Arrays.asList(samsungStock, skStock);
        stockInfoRepository.upsertMultipleStockInfos(list);

        // then - 개별 조회 및 전체 데이터 검증


        List<String> stockCodes = Arrays.asList(samsungStock.getStockCode(), skStock.getStockCode(), invaildStockCode);
        List<StockInfo> foundStocks = stockInfoRepository.findByMultipleStockCodes(stockCodes);

        assertEquals(2, foundStocks.size());

        Optional<StockInfo> samsung = stockInfoRepository.findByStockCode("005930");
        Optional<StockInfo> sk = stockInfoRepository.findByStockCode("000660");

        assertTrue(samsung.isPresent());
        assertTrue(sk.isPresent());

        // 삼성전자 데이터 검증
        StockInfo samsungInfo = samsung.get();
        assertEquals(samsungStock.getStockCode(), samsungInfo.getStockCode());
        assertEquals(samsungStock.getPrice(), samsungInfo.getPrice());
        assertEquals(samsungStock.getHigh(), samsungInfo.getHigh());
        assertEquals(samsungStock.getLow(), samsungInfo.getLow());
        assertEquals(samsungStock.getOpen(), samsungInfo.getOpen());
        assertEquals(samsungStock.getStandard(), samsungInfo.getStandard());
        assertEquals(samsungStock.getChange(), samsungInfo.getChange());
        assertEquals(samsungStock.getChangeRate(), samsungInfo.getChangeRate());
        assertEquals(samsungStock.getVolume(), samsungInfo.getVolume());
        assertEquals(samsungStock.getAmount(), samsungInfo.getAmount());

        // SK하이닉스 데이터 검증
        StockInfo skInfo = sk.get();
        assertEquals(skStock.getStockCode(), skInfo.getStockCode());
        assertEquals(skStock.getPrice(), skInfo.getPrice());
        assertEquals(skStock.getHigh(), skInfo.getHigh());
        assertEquals(skStock.getLow(), skInfo.getLow());
        assertEquals(skStock.getOpen(), skInfo.getOpen());
        assertEquals(skStock.getStandard(), skInfo.getStandard());
        assertEquals(skStock.getChange(), skInfo.getChange());
        assertEquals(skStock.getChangeRate(), skInfo.getChangeRate());
        assertEquals(skStock.getVolume(), skInfo.getVolume());
        assertEquals(skStock.getAmount(), skInfo.getAmount());
    }

    @Test
    @DisplayName("주식 정보 복수건 맵 저장 및 복수건 조회 테스트")
    void insertMultipleStockOfMapAndMultipleFind() {
        String invaildStockCode = "this is not a stockCode";

        // given - 맵으로 저장
        Map<String, StockInfo> stockMap = Map.of(
                samsungStock.getStockCode(), samsungStock,
                skStock.getStockCode(), skStock
        );
        stockInfoRepository.upsertMultipleStockInfos(stockMap);

        // then - 복수건 조회
        List<String> stockCodes = Arrays.asList(samsungStock.getStockCode(), skStock.getStockCode(), invaildStockCode);
        List<StockInfo> foundStocks = stockInfoRepository.findByMultipleStockCodes(stockCodes);

        assertEquals(2, foundStocks.size());

        // 각 종목 데이터 검증 (순서 무관하게 검증)
        Map<String, StockInfo> resultMap = foundStocks.stream().collect(Collectors.toMap(StockInfo::getStockCode, stock -> stock));

        // 삼성전자 데이터 검증
        StockInfo samsungInfo = resultMap.get(samsungStock.getStockCode());
        assertNotNull(samsungInfo);
        assertEquals(samsungStock.getStockCode(), samsungInfo.getStockCode());
        assertEquals(samsungStock.getPrice(), samsungInfo.getPrice());
        assertEquals(samsungStock.getHigh(), samsungInfo.getHigh());
        assertEquals(samsungStock.getLow(), samsungInfo.getLow());
        assertEquals(samsungStock.getOpen(), samsungInfo.getOpen());
        assertEquals(samsungStock.getStandard(), samsungInfo.getStandard());
        assertEquals(samsungStock.getChange(), samsungInfo.getChange());
        assertEquals(samsungStock.getChangeRate(), samsungInfo.getChangeRate());
        assertEquals(samsungStock.getVolume(), samsungInfo.getVolume());
        assertEquals(samsungStock.getAmount(), samsungInfo.getAmount());

        // SK하이닉스 데이터 검증
        StockInfo skInfo = resultMap.get(skStock.getStockCode());
        assertNotNull(skInfo);
        assertEquals(skStock.getStockCode(), skInfo.getStockCode());
        assertEquals(skStock.getPrice(), skInfo.getPrice());
        assertEquals(skStock.getHigh(), skInfo.getHigh());
        assertEquals(skStock.getLow(), skInfo.getLow());
        assertEquals(skStock.getOpen(), skInfo.getOpen());
        assertEquals(skStock.getStandard(), skInfo.getStandard());
        assertEquals(skStock.getChange(), skInfo.getChange());
        assertEquals(skStock.getChangeRate(), skInfo.getChangeRate());
        assertEquals(skStock.getVolume(), skInfo.getVolume());
        assertEquals(skStock.getAmount(), skInfo.getAmount());
    }

    @Test
    @DisplayName("주식 정보 단건 부분 수정 및 조회 테스트")
    void updateAndFindStockByStockCode() {
        stockInfoRepository.upsertStockInfo(samsungStock);

        // when - 부분 업데이트 (일부 필드만 변경)
        StockInfo partialUpdate = StockInfo.builder().stockCode(samsungStock.getStockCode()).price(150000L)        // 변경
                .high(160000L)         // 변경
                .changeRate(2.5)       // 변경
                .amount(0L)            // 변경
                // 나머지 필드는 null로 설정 (기존 값 유지되어야 함)
                .build();

        stockInfoRepository.upsertStockInfo(partialUpdate);

        // then
        Optional<StockInfo> found = stockInfoRepository.findByStockCode(samsungStock.getStockCode());
        assertTrue(found.isPresent());

        StockInfo result = found.get();
        assertEquals(samsungStock.getStockCode(), result.getStockCode());
        assertEquals(partialUpdate.getPrice(), result.getPrice());      // 변경된 값
        assertEquals(partialUpdate.getHigh(), result.getHigh());       // 변경된 값
        assertEquals(samsungStock.getLow(), result.getLow());        // 기존 값 유지
        assertEquals(samsungStock.getOpen(), result.getOpen());       // 기존 값 유지
        assertEquals(samsungStock.getStandard(), result.getStandard());   // 기존 값 유지
        assertEquals(samsungStock.getChange(), result.getChange());     // 기존 값 유지
        assertEquals(partialUpdate.getChangeRate(), result.getChangeRate());     // 변경된 값
        assertEquals(samsungStock.getVolume(), result.getVolume());     // 기존 값 유지
        assertEquals(partialUpdate.getAmount(), result.getAmount());          // 변경된 값
    }

    @Test
    @DisplayName("주식 정보 단건 삭제")
    void findStockInfoByStockId() {
        stockInfoRepository.upsertStockInfo(samsungStock);
        Optional<StockInfo> findStockInfo = stockInfoRepository.findByStockCode(samsungStock.getStockCode());
        assertTrue(findStockInfo.isPresent());

        stockInfoRepository.deleteByStockCode(samsungStock.getStockCode());
        Optional<StockInfo> findStockInfoAfterDelete = stockInfoRepository.findByStockCode(samsungStock.getStockCode());
        assertTrue(findStockInfoAfterDelete.isEmpty());
    }

}
