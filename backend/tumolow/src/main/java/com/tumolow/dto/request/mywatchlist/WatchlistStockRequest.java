package com.tumolow.dto.request.mywatchlist;

/**
 * WatchlistStockRequest
 *
 * - POST/DELETE 요청에서 받는 관심 종목 요청 바디입니다.
 */
public record WatchlistStockRequest(String stockCode) {}


