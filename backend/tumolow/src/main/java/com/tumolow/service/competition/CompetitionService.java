package com.tumolow.service.competition;

import com.tumolow.dto.response.competition.CompetitionResponse;
import java.util.List;

/**
 * CompetitionService (서비스 인터페이스)
 *
 * - "인터페이스"는 규격서 역할을 합니다. 어떤 기능을 제공하는지 메서드 시그니처로만 정의합니다.
 * - 실제 동작(구현)은 별도의 클래스(구현체)가 담당합니다.
 * - 이렇게 분리하면 교체/테스트가 쉬워지고, 의존성 주입 시 유연해집니다.
 */
public interface CompetitionService {

    /**
     * 모든 대회를 조회하여, 응답에 사용할 형태(CompetitionResponse)로 반환합니다.
     * - 요구사항: 필터/페이징 없이 전체 목록을 그대로 반환합니다.
     * - 시간 값은 DB의 epoch millisecond(Long)을 그대로 전달합니다.
     */
    List<CompetitionResponse> getAllCompetitions();

    /**
     * competitionId로 단일 대회 정보를 조회합니다.
     * - 존재하지 않으면 404에 해당하는 예외를 던집니다.
     */
    CompetitionResponse getCompetitionById(Long competitionId);
}


