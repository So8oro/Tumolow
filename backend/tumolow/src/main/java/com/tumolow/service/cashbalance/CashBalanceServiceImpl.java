package com.tumolow.service.cashbalance;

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
}


