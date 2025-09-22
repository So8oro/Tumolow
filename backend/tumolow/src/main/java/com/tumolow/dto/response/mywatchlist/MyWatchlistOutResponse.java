package com.tumolow.dto.response.mywatchlist;

import java.util.List;

/**
 * MyWatchlistOutResponse
 *
 * - GET /api/my/watchlist 응답의 최상위 래퍼 DTO입니다.
 * - 명세에 따라 최상위 키를 Out으로 맞춥니다.
 */
public record MyWatchlistOutResponse(List<WatchlistEntry> Out) {}


