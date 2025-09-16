package com.tumolow.controller;

import com.tumolow.dto.response.competition.CompetitionsOutResponse;
import com.tumolow.dto.response.competition.CompetitionResponse;
import com.tumolow.service.competition.CompetitionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * CompetitionController
 *
 * - 클라이언트가 HTTP로 호출하는 진입점입니다.
 * - GET /api/competitions 요청을 처리하고, 명세에 맞는 JSON을 반환합니다.
 * - Content-Type은 "application/json; charset=utf-8" 으로 설정합니다.
 * - 보안 정책: 요청대로 공개 허용 설정은 여기서 하지 않습니다.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/competitions")
public class CompetitionController {

    private final CompetitionService competitionService;

    /**
     * 전체 대회 목록을 반환합니다.
     * - 최상위 키는 반드시 "Out" 이어야 하므로, 전용 래퍼 DTO를 사용합니다.
     * - endTime은 null이면 JSON에 나타나지 않습니다.
     */
    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE + "; charset=utf-8")
    public ResponseEntity<CompetitionsOutResponse> getCompetitions() {
        return ResponseEntity.ok(
                new CompetitionsOutResponse(competitionService.getAllCompetitions())
        );
    }

    /**
     * 개별 대회 정보를 반환합니다.
     * - 최상위 래퍼 없이 CompetitionResponse 단일 객체를 반환합니다.
     */
    @GetMapping(value = "/{competitionId}", produces = MediaType.APPLICATION_JSON_VALUE + "; charset=utf-8")
    public ResponseEntity<CompetitionResponse> getCompetitionById(@PathVariable("competitionId") Long competitionId) {
        return ResponseEntity.ok(competitionService.getCompetitionById(competitionId));
    }
}


