package com.tumolow.service.competition;

/**
 * CompetitionRankUpdateService
 *
 * - 10분마다 현재 자산(예수금 + 보유 평가액)을 집계하여 랭킹 스냅샷을 저장합니다.
 */
public interface CompetitionRankUpdateService {

    void aggregateAndSaveRanks();
}


