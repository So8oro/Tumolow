package com.tumolow.service.myholdings;

import com.tumolow.dto.response.my.MyHoldingsOutResponse;

/**
 * MyHoldingsService
 *
 * - 사용자 보유 종목에 대한 조회 및 내부 조작 기능을 제공합니다.
 */
public interface MyHoldingsService {

    /**
     * 사용자의 보유 종목 목록을 조회합니다.
     * - 각 종목의 현재가는 StockInfoService에서 조회하여 price로 매핑합니다.
     * - 현재가 미존재 시 price는 0으로 반환합니다.
     */
    MyHoldingsOutResponse getHoldings(Long userId);

    /** 신규 생성 또는 갱신 */
    void upsertHolding(Long userId, String stockCode, long qty, long avgPrice);

    /** 평단가 갱신 */
    void updateAveragePrice(Long userId, String stockCode, long avgPrice);

    /** 수량 갱신 */
    void updateQuantity(Long userId, String stockCode, long qty);

    /** 증감/평단 동시 조정 (매수/매도 반영) */
    void adjustHolding(Long userId, String stockCode, long qtyDelta, Long newAvgPrice);

    /** 보유 삭제 */
    void removeHolding(Long userId, String stockCode);

    /** 체결 정보를 기반으로 보유 종목 업데이트 (매수/매도 모두 처리) */
    void updateHoldingFromExecution(Long userId, String stockCode, long executedQty, long executedPrice, boolean isBuy);

    /** 특정 종목의 현재 보유 수량 조회 (보유하지 않으면 0 반환) */
    long getHoldingQuantity(Long userId, String stockCode);
}


