package com.tumolow.repository;

import com.tumolow.entity.CashBalance;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * CashBalanceRepository
 *
 * - 사용자별 예수금 잔액을 조회/저장하는 JPA 리포지토리입니다.
 */
public interface CashBalanceRepository extends JpaRepository<CashBalance, Long> {

    /**
     * 사용자 ID로 예수금 레코드를 조회합니다.
     */
    Optional<CashBalance> findByUserId(Long userId);
}


