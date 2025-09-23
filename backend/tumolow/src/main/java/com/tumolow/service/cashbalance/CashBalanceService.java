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

    /**
     * 내부 로직에서 예수금을 지정 금액으로 갱신합니다.
     * - 레코드가 없으면 생성 후 해당 금액으로 초기화합니다.
     * - 음수 금액은 허용하지 않습니다.
     *
     * @param userId 사용자 ID
     * @param newBalance 새로 설정할 잔액(0 이상)
     * @return 갱신 후 잔액
     */
    long updateCashBalance(Long userId, long newBalance);
}


