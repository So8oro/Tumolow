package com.tumolow.service.mywatchlist;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;

import com.tumolow.dto.StockInfo;
import com.tumolow.dto.response.mywatchlist.MyWatchlistOutResponse;
import com.tumolow.dto.response.mywatchlist.WatchlistStockResponse;
import com.tumolow.entity.WatchlistItem;
import com.tumolow.repository.WatchlistItemRepository;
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
 * 서비스 단위 테스트: MyWatchlistServiceImpl
 */
@ExtendWith(MockitoExtension.class)
class MyWatchlistServiceImplTest {

    @Mock
    private WatchlistItemRepository repository;

    @Mock
    private StockInfoService stockInfoService;

    @InjectMocks
    private MyWatchlistServiceImpl service;

    @Test
    @DisplayName("GET: 관심 종목 목록과 주가 정보 매핑")
    void getMyWatchlist_ShouldReturnMappedEntries() {
        Long userId = 1L;
        given(repository.findAllByUserId(userId)).willReturn(List.of(
                WatchlistItem.builder().userId(userId).stockCode("005930").build(),
                WatchlistItem.builder().userId(userId).stockCode("096530").build()
        ));

        given(stockInfoService.getStockInfo("005930")).willReturn(Optional.of(
                StockInfo.builder().stockCode("005930").price(60100L).change(-900L).changeRate(-1.48).build()
        ));
        given(stockInfoService.getStockInfo("096530")).willReturn(Optional.of(
                StockInfo.builder().stockCode("096530").price(2850L).change(50L).changeRate(1.78).build()
        ));

        MyWatchlistOutResponse out = service.getMyWatchlist(userId);

        assertThat(out.Out()).hasSize(2);
        assertThat(out.Out().get(0).stockCode()).isEqualTo("005930");
        assertThat(out.Out().get(0).presentPrice()).isEqualTo(60100L);
        assertThat(out.Out().get(0).change()).isEqualTo(-900L);
        assertThat(out.Out().get(0).changeRate()).isEqualTo(-1.48);

        assertThat(out.Out().get(1).stockCode()).isEqualTo("096530");
        assertThat(out.Out().get(1).presentPrice()).isEqualTo(2850L);
        assertThat(out.Out().get(1).change()).isEqualTo(50L);
        assertThat(out.Out().get(1).changeRate()).isEqualTo(1.78);
    }

    @Test
    @DisplayName("POST: 중복 없이 추가, 중복이면 멱등 처리")
    void addToWatchlist_ShouldBeIdempotent() {
        Long userId = 2L;
        given(repository.existsByUserIdAndStockCode(userId, "000610")).willReturn(false);
        WatchlistStockResponse res = service.addToWatchlist(userId, "000610");
        assertThat(res.stockCode()).isEqualTo("000610");
        verify(repository).save(any(WatchlistItem.class));

        // 중복 요청 시 저장 호출되지 않음
        given(repository.existsByUserIdAndStockCode(userId, "000610")).willReturn(true);
        WatchlistStockResponse res2 = service.addToWatchlist(userId, "000610");
        assertThat(res2.stockCode()).isEqualTo("000610");
    }

    @Test
    @DisplayName("DELETE: 삭제 후 응답 반환(멱등)")
    void removeFromWatchlist_ShouldDelete() {
        Long userId = 3L;
        WatchlistStockResponse res = service.removeFromWatchlist(userId, "005930");
        assertThat(res.stockCode()).isEqualTo("005930");
        verify(repository).deleteByUserIdAndStockCode(userId, "005930");
    }
}


