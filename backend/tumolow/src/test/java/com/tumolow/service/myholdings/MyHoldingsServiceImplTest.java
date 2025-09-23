package com.tumolow.service.myholdings;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.tumolow.dto.StockInfo;
import com.tumolow.dto.response.my.MyHoldingsOutResponse;
import com.tumolow.entity.HoldingItem;
import com.tumolow.repository.HoldingItemRepository;
import com.tumolow.service.StockInfoService;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/**
 * 서비스 단위 테스트: MyHoldingsServiceImpl
 */
@ExtendWith(MockitoExtension.class)
class MyHoldingsServiceImplTest {

    @Mock
    private HoldingItemRepository repository;

    @Mock
    private StockInfoService stockInfoService;

    @InjectMocks
    private MyHoldingsServiceImpl service;

    @Test
    @DisplayName("GET: 보유 종목과 현재가 매핑, 미존재 시 0 반환")
    void getHoldings_ShouldMapWithZeroWhenPriceMissing() {
        Long userId = 1L;
        given(repository.findAllByUserId(userId)).willReturn(List.of(
                HoldingItem.builder().id(1L).userId(userId).stockCode("005930").avgPrice(60000L).qty(50L).build(),
                HoldingItem.builder().id(2L).userId(userId).stockCode("096530").avgPrice(60000L).qty(100L).build()
        ));

        given(stockInfoService.getStockInfo("005930")).willReturn(Optional.of(
                StockInfo.builder().stockCode("005930").price(60100L).build()
        ));
        given(stockInfoService.getStockInfo("096530")).willReturn(Optional.empty());

        MyHoldingsOutResponse out = service.getHoldings(userId);

        assertThat(out.Out()).hasSize(2);
        assertThat(out.Out().get(0).stockCode()).isEqualTo("005930");
        assertThat(out.Out().get(0).price()).isEqualTo(60100L);
        assertThat(out.Out().get(0).avgPrice()).isEqualTo(60000L);
        assertThat(out.Out().get(0).qty()).isEqualTo(50L);

        assertThat(out.Out().get(1).stockCode()).isEqualTo("096530");
        assertThat(out.Out().get(1).price()).isEqualTo(0L);
        assertThat(out.Out().get(1).avgPrice()).isEqualTo(60000L);
        assertThat(out.Out().get(1).qty()).isEqualTo(100L);
    }

    @Test
    @DisplayName("UPSERT: qty==0이면 자동 삭제")
    void upsertHolding_ShouldAutoDeleteWhenQtyZero() {
        Long userId = 10L;
        service.upsertHolding(userId, "005930", 0L, 60000L);
        verify(repository).deleteByUserIdAndStockCode(userId, "005930");
        verify(repository, never()).save(any(HoldingItem.class));
    }

    @Test
    @DisplayName("UPSERT: 신규 저장 또는 갱신")
    void upsertHolding_ShouldInsertOrUpdate() {
        Long userId = 2L;
        given(repository.findByUserIdAndStockCode(userId, "005930")).willReturn(Optional.empty());
        service.upsertHolding(userId, "005930", 10L, 50000L);
        verify(repository).save(any(HoldingItem.class));
    }

    @Test
    @DisplayName("UPDATE AVG: 평단가 갱신")
    void updateAveragePrice_ShouldUpdate() {
        Long userId = 3L;
        given(repository.findByUserIdAndStockCode(userId, "005930")).willReturn(Optional.of(
                HoldingItem.builder().id(1L).userId(userId).stockCode("005930").avgPrice(50000L).qty(10L).build()
        ));
        service.updateAveragePrice(userId, "005930", 51000L);
        verify(repository).save(any(HoldingItem.class));
    }

    @Test
    @DisplayName("UPDATE QTY: 수량 0이면 삭제, 아니면 갱신")
    void updateQuantity_ShouldDeleteWhenZero() {
        Long userId = 4L;
        given(repository.findByUserIdAndStockCode(userId, "005930")).willReturn(Optional.of(
                HoldingItem.builder().id(1L).userId(userId).stockCode("005930").avgPrice(50000L).qty(10L).build()
        ));
        service.updateQuantity(userId, "005930", 0L);
        verify(repository).deleteByUserIdAndStockCode(userId, "005930");
    }

    @Test
    @DisplayName("ADJUST: 수량 증감과 평단 조정")
    void adjustHolding_ShouldAdjust() {
        Long userId = 5L;
        given(repository.findByUserIdAndStockCode(userId, "005930")).willReturn(Optional.of(
                HoldingItem.builder().id(1L).userId(userId).stockCode("005930").avgPrice(50000L).qty(10L).build()
        ));
        service.adjustHolding(userId, "005930", 5L, 50500L);
        verify(repository).save(any(HoldingItem.class));
    }

    @Test
    @DisplayName("REMOVE: 삭제")
    void removeHolding_ShouldDelete() {
        Long userId = 6L;
        service.removeHolding(userId, "005930");
        verify(repository).deleteByUserIdAndStockCode(userId, "005930");
    }
}
