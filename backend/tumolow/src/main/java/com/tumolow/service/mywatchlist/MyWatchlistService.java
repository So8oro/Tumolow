package com.tumolow.service.mywatchlist;

import com.tumolow.dto.response.mywatchlist.MyWatchlistOutResponse;
import com.tumolow.dto.response.mywatchlist.WatchlistStockResponse;

/**
 * MyWatchlistService
 *
 * - 사용자 관심 종목에 대한 조회/추가/삭제 기능을 제공합니다.
 */
public interface MyWatchlistService {

    /**
     * 사용자의 관심 종목 목록을 조회합니다.
     * - 각 종목의 현재가/전일대비/등락률은 StockInfoService를 통해 조회하여 매핑합니다.
     */
    MyWatchlistOutResponse getMyWatchlist(Long userId);

    /**
     * 사용자의 관심 종목 목록에 종목을 추가합니다(멱등).
     */
    WatchlistStockResponse addToWatchlist(Long userId, String stockCode);

    /**
     * 사용자의 관심 종목 목록에서 종목을 삭제합니다(멱등).
     */
    WatchlistStockResponse removeFromWatchlist(Long userId, String stockCode);
}


