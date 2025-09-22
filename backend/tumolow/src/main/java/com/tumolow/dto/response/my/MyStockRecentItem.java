package com.tumolow.dto.response.my;

/**
 * MyStockRecentItem
 *
 * - 최근 본 종목 한 건의 응답 모델입니다.
 * - presentPrice는 현재가(StockInfo.price)를 매핑합니다.
 */
public record MyStockRecentItem(
        String stockCode,
        Long presentPrice,
        Long change,
        Double changeRate
) {}


