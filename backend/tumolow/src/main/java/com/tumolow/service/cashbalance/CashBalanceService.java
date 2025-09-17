package com.tumolow.service.cashbalance;

/**
 * CashBalanceService
 *
 * - 예수금 관련 도메인 서비스를 제공합니다(조회 중심).
 */
public interface CashBalanceService {

    /**
     * 사용자 예수금 잔액 조회. 없으면 0 반환.
     */
    long getCashBalance(Long userId);
}


