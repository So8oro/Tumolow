package com.tumolow.dto.response.competition;

import java.util.List;

/**
 * CurrentRankOutResponse
 *
 * - GET /api/competitions/current/rank 응답의 최상위 래퍼 DTO입니다.
 */
public record CurrentRankOutResponse(
        List<RankEntryResponse> Out,
        MyRankResponse my,
        long baseTime
) {}


