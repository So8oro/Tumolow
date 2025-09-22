package com.tumolow.dto.response.competition;

/**
 * RankEntryResponse
 *
 * - 상위 랭킹 항목의 응답 모델입니다.
 */
public record RankEntryResponse(
        int rank,
        long userId,
        String nickname,
        long totalAssets,
        double returnRate
) {}


