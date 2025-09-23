package com.tumolow.service.cashbalance;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;

import com.tumolow.entity.CashBalance;
import com.tumolow.repository.CashBalanceRepository;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/**
 * 서비스 단위 테스트: 예수금 조회 로직 검증
 * - Repository는 Mock으로 대체하여 서비스 로직만 검증합니다.
 */
@ExtendWith(MockitoExtension.class)
class CashBalanceServiceImplTest {

    @Mock
    private CashBalanceRepository cashBalanceRepository;

    @InjectMocks
    private CashBalanceServiceImpl cashBalanceService;

    @Test
    @DisplayName("예수금 레코드 존재 시 해당 balance 반환")
    void getCashBalance_WhenExists_ReturnsBalance() {
        // given
        Long userId = 1L;
        CashBalance entity = CashBalance.builder()
                .id(10L)
                .userId(userId)
                .balance(5000L)
                .build();
        given(cashBalanceRepository.findByUserId(userId)).willReturn(Optional.of(entity));

        // when
        long result = cashBalanceService.getCashBalance(userId);

        // then
        assertThat(result).isEqualTo(5000L);
    }

    @Test
    @DisplayName("예수금 레코드 없으면 0 반환")
    void getCashBalance_WhenAbsent_ReturnsZero() {
        // given
        Long userId = 2L;
        given(cashBalanceRepository.findByUserId(userId)).willReturn(Optional.empty());

        // when
        long result = cashBalanceService.getCashBalance(userId);

        // then
        assertThat(result).isZero();
    }

    @Test
    @DisplayName("updateCashBalance: 기존 레코드가 있으면 잔액을 갱신한다")
    void updateCashBalance_WhenExists_ShouldUpdateBalance() {
        // given
        Long userId = 3L;
        CashBalance entity = CashBalance.builder()
                .id(30L)
                .userId(userId)
                .balance(5000L)
                .build();
        given(cashBalanceRepository.findByUserId(userId)).willReturn(Optional.of(entity));
        // save 시 갱신된 엔티티를 반환한다고 가정
        given(cashBalanceRepository.save(entity)).willAnswer(invocation -> entity);

        // when
        long result = cashBalanceService.updateCashBalance(userId, 7000L);

        // then
        assertThat(result).isEqualTo(7000L);
        verify(cashBalanceRepository).save(entity);
    }

    @Test
    @DisplayName("updateCashBalance: 기존 레코드 없으면 생성 후 잔액을 10_000_000으로 설정한다")
    void updateCashBalance_WhenAbsent_ShouldCreateAndSetBalance() {
        // given
        Long userId = 4L;
        given(cashBalanceRepository.findByUserId(userId)).willReturn(Optional.empty());
        given(cashBalanceRepository.save(any(CashBalance.class))).willAnswer(invocation -> invocation.getArgument(0));

        // when
        long result = cashBalanceService.updateCashBalance(userId, 10_000_000L);

        // then
        assertThat(result).isEqualTo(10_000_000L);
        verify(cashBalanceRepository).save(any(CashBalance.class));
    }
}


