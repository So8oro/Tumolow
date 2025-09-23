package com.tumolow.repository;

import com.tumolow.dto.StockInfo;
import com.tumolow.dto.external.DbRestMultiPriceResponse;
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

    @Test
    @DisplayName("불변객체 테스트 - 조회된 객체는 안전한 참조")
    void immutableObjectTest() {
        stockInfoRepository.upsertStockInfo(samsungStock);

        Optional<StockInfo> found1 = stockInfoRepository.findByStockCode(samsungStock.getStockCode());
        Optional<StockInfo> found2 = stockInfoRepository.findByStockCode(samsungStock.getStockCode());

        assertTrue(found1.isPresent());
        assertTrue(found2.isPresent());

        // 동일한 불변 객체 참조를 반환하므로 == 비교가 가능
        assertSame(found1.get(), found2.get());

        // toBuilder()로 새 객체 생성 테스트
        StockInfo modified = found1.get().toBuilder()
                .price(999999L)
                .build();

        // 원본은 변경되지 않음
        assertNotEquals(found1.get().getPrice(), modified.getPrice());
        assertEquals(samsungStock.getPrice(), found1.get().getPrice());
    }

    @Test
    @DisplayName("외부 API MultiPriceItem 일괄 저장 및 변환 테스트")
    void upsertMultiplePriceItems() {
        // given - DB증권 API 응답 데이터 모킹
        DbRestMultiPriceResponse.MultiPriceItem item1 = createMultiPriceItem(
                "005930", 75000L, 77000L, 74000L, 75500L, 73000L, 2000L, 2.74
        );
        DbRestMultiPriceResponse.MultiPriceItem item2 = createMultiPriceItem(
                "000660", 85000L, 87000L, 83000L, 84000L, 82000L, 3000L, 3.66
        );
        DbRestMultiPriceResponse.MultiPriceItem item3 = createMultiPriceItem(
                "035420", 95000L, 98000L, 93000L, 94000L, 92000L, 3000L, 3.26
        );

        List<DbRestMultiPriceResponse.MultiPriceItem> multiPriceItems = Arrays.asList(item1, item2, item3);

        // when - 일괄 저장
        stockInfoRepository.upsertMultiplePriceItems(multiPriceItems);

        // then - 모든 데이터가 올바르게 저장되었는지 검증
        Optional<StockInfo> samsung = stockInfoRepository.findByStockCode("005930");
        Optional<StockInfo> sk = stockInfoRepository.findByStockCode("000660");
        Optional<StockInfo> naver = stockInfoRepository.findByStockCode("035420");

        assertTrue(samsung.isPresent());
        assertTrue(sk.isPresent());
        assertTrue(naver.isPresent());

        // 삼성전자 데이터 검증
        StockInfo samsungInfo = samsung.get();
        assertEquals("005930", samsungInfo.getStockCode());
        assertEquals(75000L, samsungInfo.getPrice());
        assertEquals(77000L, samsungInfo.getHigh());
        assertEquals(74000L, samsungInfo.getLow());
        assertEquals(75500L, samsungInfo.getOpen());
        assertEquals(73000L, samsungInfo.getStandard());
        assertEquals(2000L, samsungInfo.getChange());
        assertEquals(2.74, samsungInfo.getChangeRate());
        assertNull(samsungInfo.getVolume()); // MultiPriceItem에는 volume, amount, baseTime 없음
        assertNull(samsungInfo.getAmount());
        assertNull(samsungInfo.getBaseTime());

        // SK하이닉스 데이터 검증
        StockInfo skInfo = sk.get();
        assertEquals("000660", skInfo.getStockCode());
        assertEquals(85000L, skInfo.getPrice());
        assertEquals(3.66, skInfo.getChangeRate());

        // NAVER 데이터 검증
        StockInfo naverInfo = naver.get();
        assertEquals("035420", naverInfo.getStockCode());
        assertEquals(95000L, naverInfo.getPrice());
        assertEquals(3.26, naverInfo.getChangeRate());
    }

    @Test
    @DisplayName("MultiPriceItem과 기존 데이터 병합 테스트")
    void upsertMultiplePriceItemsWithExistingData() {
        // given - 기존 데이터가 있는 상태
        stockInfoRepository.upsertStockInfo(samsungStock);

        // 외부 API에서 일부 필드만 포함된 데이터
        DbRestMultiPriceResponse.MultiPriceItem updatedItem = createMultiPriceItem(
                "005930", 75000L, 77000L, 74000L, 75500L, 73000L, 2500L, 3.42
        );

        // when - 업데이트
        stockInfoRepository.upsertMultiplePriceItems(List.of(updatedItem));

        // then - 기존 데이터와 새 데이터가 병합되어야 함
        Optional<StockInfo> found = stockInfoRepository.findByStockCode("005930");
        assertTrue(found.isPresent());

        StockInfo result = found.get();
        assertEquals("005930", result.getStockCode());

        // 새로 업데이트된 값들
        assertEquals(75000L, result.getPrice());
        assertEquals(77000L, result.getHigh());
        assertEquals(74000L, result.getLow());
        assertEquals(75500L, result.getOpen());
        assertEquals(73000L, result.getStandard());
        assertEquals(2500L, result.getChange());
        assertEquals(3.42, result.getChangeRate());

        // 기존 값이 유지되어야 하는 필드들 (MultiPriceItem에 없는 필드)
        assertEquals(samsungStock.getVolume(), result.getVolume());
        assertEquals(samsungStock.getAmount(), result.getAmount());
        assertEquals(samsungStock.getBaseTime(), result.getBaseTime());
    }

    // 테스트 헬퍼 메서드
    private DbRestMultiPriceResponse.MultiPriceItem createMultiPriceItem(
            String stockCode, Long price, Long high, Long low, Long open,
            Long standard, Long change, Double changeRate) {

        // Reflection을 사용하여 private 필드 설정 (실제로는 JSON 역직렬화로 생성됨)
        try {
            DbRestMultiPriceResponse.MultiPriceItem item = new DbRestMultiPriceResponse.MultiPriceItem();

            var stockCodeField = item.getClass().getDeclaredField("stockCode");
            stockCodeField.setAccessible(true);
            stockCodeField.set(item, stockCode);

            var priceField = item.getClass().getDeclaredField("price");
            priceField.setAccessible(true);
            priceField.set(item, price);

            var highField = item.getClass().getDeclaredField("high");
            highField.setAccessible(true);
            highField.set(item, high);

            var lowField = item.getClass().getDeclaredField("low");
            lowField.setAccessible(true);
            lowField.set(item, low);

            var openField = item.getClass().getDeclaredField("open");
            openField.setAccessible(true);
            openField.set(item, open);

            var standardField = item.getClass().getDeclaredField("standard");
            standardField.setAccessible(true);
            standardField.set(item, standard);

            var changeField = item.getClass().getDeclaredField("change");
            changeField.setAccessible(true);
            changeField.set(item, change);

            var changeRateField = item.getClass().getDeclaredField("changeRate");
            changeRateField.setAccessible(true);
            changeRateField.set(item, changeRate);

            return item;
        } catch (Exception e) {
            throw new RuntimeException("Failed to create MultiPriceItem", e);
        }
    }

}
