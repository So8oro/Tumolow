package com.tumolow.dto.response.my;

/**
 * MyHoldingsItem
 *
 * - 보유 종목 한 건의 응답 모델입니다.
 * - price는 현재가(StockInfo.price), avgPrice는 평단가, qty는 보유 수량입니다.
 */
public record MyHoldingsItem(
        String stockCode,
        Long price,
        Long avgPrice,
        Long qty
) {}


