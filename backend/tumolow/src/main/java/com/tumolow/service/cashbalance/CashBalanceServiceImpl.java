package com.tumolow.service.cashbalance;

import com.tumolow.entity.CashBalance;
import com.tumolow.repository.CashBalanceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CashBalanceServiceImpl implements CashBalanceService {

    private final CashBalanceRepository cashBalanceRepository;

    @Override
    @Transactional(readOnly = true)
    public long getCashBalance(Long userId) {
        return cashBalanceRepository.findByUserId(userId)
                .map(cb -> cb.getBalance())
                .orElse(0L);
    }

    /**
     * 내부 로직에서 예수금을 지정 금액으로 갱신합니다.
     * - 존재하지 않으면 생성 후 설정합니다.
     */
    @Override
    @Transactional
    public long updateCashBalance(Long userId, long newBalance) {
        return cashBalanceRepository.findByUserId(userId)
                .map(cb -> {
                    cb.updateBalance(newBalance);
                    return cashBalanceRepository.save(cb).getBalance();
                })
                .orElseGet(() -> cashBalanceRepository.save(
                        CashBalance.builder().userId(userId).balance(newBalance).build()
                ).getBalance());
    }
}
