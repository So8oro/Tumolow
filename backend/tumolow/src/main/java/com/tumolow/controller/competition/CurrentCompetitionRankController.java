package com.tumolow.controller.competition;

import com.tumolow.annotation.LoginUser;
import com.tumolow.dto.response.competition.CurrentRankOutResponse;
import com.tumolow.service.competition.CurrentCompetitionRankService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * CurrentCompetitionRankController
 *
 * - 진행 중인 모의 투자 대회의 최신 랭킹(상위 10명 + 내 랭킹)을 조회합니다.
 * - 최신 baseTime(10분 단위 집계)을 기준으로 응답합니다.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(value = "/api/competitions/current/rank", produces = MediaType.APPLICATION_JSON_VALUE + "; charset=utf-8")
public class CurrentCompetitionRankController {

    private final CurrentCompetitionRankService currentCompetitionRankService;

    @GetMapping
    public ResponseEntity<CurrentRankOutResponse> getCurrentRank(@LoginUser(required = false) Long userId) {
        return ResponseEntity.ok(currentCompetitionRankService.getCurrentRank(userId));
    }
}


