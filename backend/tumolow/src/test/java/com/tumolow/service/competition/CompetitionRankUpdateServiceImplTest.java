package com.tumolow.service.competition;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;

import com.tumolow.entity.HoldingItem;
import com.tumolow.entity.User;
import com.tumolow.repository.CompetitionRankRepository;
import com.tumolow.repository.HoldingItemRepository;
import com.tumolow.repository.UserRepository;
import com.tumolow.service.StockInfoService;
import com.tumolow.service.cashbalance.CashBalanceService;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class CompetitionRankUpdateServiceImplTest {

    @Mock UserRepository userRepository;
    @Mock HoldingItemRepository holdingItemRepository;
    @Mock CashBalanceService cashBalanceService;
    @Mock StockInfoService stockInfoService;
    @Mock CompetitionRankRepository competitionRankRepository;

    @InjectMocks CompetitionRankUpdateServiceImpl service;

    @Test
    @DisplayName("aggregateAndSaveRanks: 저장 호출")
    void aggregateAndSaveRanks_ShouldSaveSnapshot() {
        var u1 = User.builder().userId(1L).sub("s1").nickname("n1").deleted(false).build();
        var u2 = User.builder().userId(2L).sub("s2").nickname("n2").deleted(false).build();
        org.mockito.BDDMockito.given(userRepository.findAll()).willReturn(List.of(u1, u2));
        org.mockito.BDDMockito.given(holdingItemRepository.findAllByUserId(1L)).willReturn(List.of(
                HoldingItem.builder().userId(1L).stockCode("005930").qty(1L).avgPrice(0L).build()
        ));
        org.mockito.BDDMockito.given(holdingItemRepository.findAllByUserId(2L)).willReturn(List.of());
        org.mockito.BDDMockito.given(cashBalanceService.getCashBalance(1L)).willReturn(10_000_000L);
        org.mockito.BDDMockito.given(cashBalanceService.getCashBalance(2L)).willReturn(10_000_000L);
        org.mockito.BDDMockito.given(stockInfoService.getMultipleStockInfos(java.util.List.of("005930")))
                .willReturn(java.util.List.of());

        service.aggregateAndSaveRanks();

        verify(competitionRankRepository).saveAll(any());
    }
}


