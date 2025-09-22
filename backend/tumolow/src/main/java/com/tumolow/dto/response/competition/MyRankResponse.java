package com.tumolow.dto.response.competition;

/**
 * MyRankResponse
 *
 * - 현재 로그인한 사용자의 개인 랭킹 정보입니다.
 */
public record MyRankResponse(
        int rank,
        long totalAssets,
        double returnRate
) {}


