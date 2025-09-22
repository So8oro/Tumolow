package com.tumolow.service.competition;

import com.tumolow.dto.response.competition.CurrentRankOutResponse;

/**
 * CurrentCompetitionRankService
 *
 * - 최신 랭킹(baseTime 기준) 조회 서비스입니다.
 */
public interface CurrentCompetitionRankService {

    CurrentRankOutResponse getCurrentRank(Long userId);
}


