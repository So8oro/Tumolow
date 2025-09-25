package com.tumolow.service;

/**
 * SellableQuantityService
 *
 * 사용자별 매도 가능 수량을 관리하는 서비스
 * 매도 주문 생성/취소/정정 시 매도 가능 수량을 실시간으로 추적하여
 * 보유 수량을 초과하는 매도 주문을 방지합니다.
 */
public interface SellableQuantityService {

    /**
     * 매도 가능 수량 조회
     * 해당 유저의 정보가 없으면 자동으로 초기화합니다.
     *
     * @param userId 사용자 ID
     * @param stockCode 종목 코드
     * @return 매도 가능 수량
     */
    long getSellableQuantity(Long userId, String stockCode);

    /**
     * 매도 가능 수량 증가
     *
     * @param userId 사용자 ID
     * @param stockCode 종목 코드
     * @param quantity 증가할 수량
     */
    void addSellableQuantity(Long userId, String stockCode, long quantity);

    /**
     * 매도 가능 수량 감소
     * 매도 가능 수량이 부족하면 false를 반환합니다.
     *
     * @param userId 사용자 ID
     * @param stockCode 종목 코드
     * @param quantity 감소할 수량
     * @return 성공 여부 (true: 성공, false: 수량 부족)
     */
    boolean reduceSellableQuantity(Long userId, String stockCode, long quantity);

    /**
     * 특정 사용자의 모든 보유 종목에 대해 매도 가능 수량 초기화
     *
     * @param userId 사용자 ID
     */
    void initializeUserSellableQuantity(Long userId);

    /**
     * 전체 사용자의 매도 가능 수량 초기화 (애플리케이션 시작 시 호출)
     */
    void initializeAllSellableQuantities();
}