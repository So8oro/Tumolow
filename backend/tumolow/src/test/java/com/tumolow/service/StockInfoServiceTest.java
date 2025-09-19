package com.tumolow.service;

import com.tumolow.dto.ExecEvent;
import com.tumolow.dto.ExecInfo;
import com.tumolow.dto.StockInfo;
import com.tumolow.infrastructure.DbRestClient;
import com.tumolow.repository.StockInfoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class StockInfoServiceTest {

    @InjectMocks
    private StockInfoService stockInfoService;

    @Mock
    private StockInfoRepository stockInfoRepository;

    @Mock
    private DbRestClient dbRestClient;

    private StockInfo sampleStockInfo;
    private StockInfo execEventStockInfo;

    @BeforeEach
    void setup() {
        sampleStockInfo = StockInfo.builder()
                .stockCode("005930")
                .price(70000L)
                .high(72000L)
                .low(69000L)
                .open(71000L)
                .standard(68000L)
                .change(2000L)
                .changeRate(2.94)
                .volume(100000L)
                .amount(7000000000L)
                .build();

        execEventStockInfo = StockInfo.builder()
                .stockCode("005930")
                .price(71000L)
                .volume(110000L)
                .build();
    }

    @Test
    @DisplayName("DbWebSocketClient가 ExecEvent를 발행하면 구독하여 주식 배열을 업데이트 한다.")
    void subscribeExecEventAndUpdateStockArray() {
        // given - ExecEvent가 발행되었다고 가정
        ExecInfo execInfo = ExecInfo.builder()
                .stockCode("005930")
                .price(71000L)
                .high(72000L)
                .low(70000L)
                .open(70500L)
                .standard(69000L)
                .change(2000L)
                .changeRate(2.9)
                .volume(110000L)
                .amount(7800000000L)
                .baseTime(1640995200000L)
                .build();

        ExecEvent execEvent = new ExecEvent("005930", execInfo);

        // when - ExecEvent 구독 및 처리
        stockInfoService.handleExecEvent(execEvent);

        // then - stockInfoRepository.upsertStockInfo가 호출되어야 함
        ArgumentCaptor<StockInfo> stockCaptor = ArgumentCaptor.forClass(StockInfo.class);
        verify(stockInfoRepository, times(1)).upsertStockInfo(stockCaptor.capture());

        StockInfo capturedStock = stockCaptor.getValue();
        assertEquals("005930", capturedStock.getStockCode());
        assertEquals(71000L, capturedStock.getPrice());
        assertEquals(110000L, capturedStock.getVolume());
    }

    @Test
    @DisplayName("stockCode를 통한 StockInfo 조회 값이 없을 때, DB증권 멀티 최저가 조회를 경유해 데이터를 반환하고, 주식 배열을 업데이트한다.")
    void getStockInfoWhenNotExistsInCache() {
        // given - Repository에 데이터가 없고, 외부 API에서 데이터를 가져와야 함
        String stockCode = "005930";
        when(stockInfoRepository.findByStockCode(stockCode))
                .thenReturn(Optional.empty()) // 첫 번째 호출: 캐시 미스
                .thenReturn(Optional.of(sampleStockInfo)); // 두 번째 호출: 캐시에서 조회

        // 외부 API 호출 결과 모킹
        when(dbRestClient.getMultiPrice()).thenReturn(List.of());

        // when - StockInfo 조회
        Optional<StockInfo> result = stockInfoService.getStockInfo(stockCode);

        // then - 외부 API 호출 후 Repository에 저장되고 결과 반환
        assertTrue(result.isPresent());
        assertEquals(stockCode, result.get().getStockCode());

        // Repository와 외부 API 호출 검증
        verify(stockInfoRepository, times(1)).upsertMultiplePriceItems(any());
        verify(stockInfoRepository, times(2)).findByStockCode(stockCode); // 캐시 미스 + 재조회
        verify(dbRestClient, times(1)).getMultiPrice();
    }

    @Test
    @DisplayName("stockCode를 통한 StockInfo 조회 값이 있을 때 그 값을 반환한다.")
    void getStockInfoWhenExistsInCache() {
        // given - Repository에 데이터가 이미 존재
        String stockCode = "005930";
        when(stockInfoRepository.findByStockCode(stockCode)).thenReturn(Optional.of(sampleStockInfo));

        // when - StockInfo 조회
        Optional<StockInfo> result = stockInfoService.getStockInfo(stockCode);

        // then - Repository에서 바로 반환
        assertTrue(result.isPresent());
        assertEquals(sampleStockInfo.getStockCode(), result.get().getStockCode());
        assertEquals(sampleStockInfo.getPrice(), result.get().getPrice());
        assertEquals(sampleStockInfo.getVolume(), result.get().getVolume());

        // Repository 조회만 발생하고 upsert는 호출되지 않아야 함
        verify(stockInfoRepository, times(1)).findByStockCode(stockCode);
        verify(stockInfoRepository, never()).upsertStockInfo(any(StockInfo.class));
    }

    @Test
    @DisplayName("여러 종목 코드로 StockInfo 조회")
    void getMultipleStockInfos() {
        // given
        List<String> stockCodes = List.of("005930", "000660");
        List<StockInfo> expectedStocks = List.of(
                sampleStockInfo,
                StockInfo.builder().stockCode("000660").price(80000L).build()
        );
        when(stockInfoRepository.findByMultipleStockCodes(stockCodes)).thenReturn(expectedStocks);

        // when
        List<StockInfo> result = stockInfoService.getMultipleStockInfos(stockCodes);

        // then
        assertEquals(2, result.size());
        assertEquals("005930", result.get(0).getStockCode());
        assertEquals("000660", result.get(1).getStockCode());

        verify(stockInfoRepository, times(1)).findByMultipleStockCodes(stockCodes);
    }

    @Test
    @DisplayName("유효하지 않은 종목 코드로 조회 시 예외 발생")
    void getStockInfoWithInvalidStockCode() {
        // given - StockSymbols.ALL_GROUPS에 포함된 종목 코드는 현재 로직상 유효하지 않음
        String invalidStockCode = "999999"; // ALL_GROUPS에 포함되지 않은 종목
        when(stockInfoRepository.findByStockCode(invalidStockCode)).thenReturn(Optional.empty());

        // when & then
        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            stockInfoService.getStockInfo(invalidStockCode);
        });

        assertEquals("유효하지 않은 주식 코드입니다", exception.getMessage());
        verify(stockInfoRepository, times(1)).findByStockCode(invalidStockCode);
        // dbRestClient.getMultiPrice()는 호출되지 않아야 함 (예외 발생으로 인해)
        verify(dbRestClient, never()).getMultiPrice();
    }

    @Test
    @DisplayName("유효한 종목 코드이지만 캐시에 없는 경우 외부 API 호출")
    void getStockInfoWithValidStockCodeButNotInCache() {
        // given - StockSymbols.ALL_GROUPS에 포함되지 않은 종목 코드는 현재 로직상 유효함
        String validStockCode = "005930"; // GROUP_1의 첫 번째 종목
        when(stockInfoRepository.findByStockCode(validStockCode))
                .thenReturn(Optional.empty()) // 첫 번째 호출: 캐시 미스
                .thenReturn(Optional.of(sampleStockInfo.toBuilder().stockCode(validStockCode).build())); // 두 번째 호출: 조회 성공

        // 외부 API 호출 결과 모킹
        when(dbRestClient.getMultiPrice()).thenReturn(List.of());

        // when - StockInfo 조회
        Optional<StockInfo> result = stockInfoService.getStockInfo(validStockCode);

        // then - 외부 API 호출 후 데이터 반환
        assertTrue(result.isPresent());
        assertEquals(validStockCode, result.get().getStockCode());

        // 검증: 유효한 종목이므로 외부 API가 호출되어야 함
        verify(stockInfoRepository, times(2)).findByStockCode(validStockCode);
        verify(stockInfoRepository, times(1)).upsertMultiplePriceItems(any());
        verify(dbRestClient, times(1)).getMultiPrice();
    }
}
