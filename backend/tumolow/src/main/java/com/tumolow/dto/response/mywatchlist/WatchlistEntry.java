package com.tumolow.dto.response.mywatchlist;

/**
 * WatchlistEntry
 *
 * - 관심 종목 한 건의 응답 모델입니다.
 * - presentPrice는 현재가(StockInfo.price)를 매핑합니다.
 */
public record WatchlistEntry(
        String stockCode,
        Long presentPrice,
        Long change,
        Double changeRate
) {}


