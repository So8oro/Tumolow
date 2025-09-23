package com.tumolow.service.competition;

import com.tumolow.dto.response.competition.CompetitionResponse;
import com.tumolow.entity.Competition;
import com.tumolow.exception.CustomRuntimeException;
import com.tumolow.exception.ExceptionCode;
import com.tumolow.repository.CompetitionRepository;
import java.util.List;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/**
 * CompetitionServiceImpl (서비스 구현체)
 *
 * - 이 클래스는 CompetitionService 인터페이스를 실제로 수행하는 "구현"입니다.
 * - 데이터베이스에서 대회 목록을 읽어오고, 클라이언트 응답에 쓰일 DTO로 변환합니다.
 * - 시간 값은 DB에 Long(epoch millisecond)로 저장되어 있으므로, 그대로 DTO에 옮깁니다.
 * - endTime은 null일 수 있으며, DTO의 JSON 직렬화에서 null은 출력되지 않습니다.
 */
@Service
@RequiredArgsConstructor
public class CompetitionServiceImpl implements CompetitionService {

    private final CompetitionRepository competitionRepository;

    @Override
    public List<CompetitionResponse> getAllCompetitions() {
        // 1) 데이터베이스에서 모든 대회 엔티티를 읽어옵니다.
        List<Competition> competitions = competitionRepository.findAll();

        // 2) 엔티티를 클라이언트에 적합한 응답 DTO로 변환합니다.
        return competitions.stream()
                .map(c -> CompetitionResponse.builder()
                        .competitionId(c.getCompetitionId())
                        .startTime(c.getStartTime())
                        .endTime(c.getEndTime())
                        .name(c.getName())
                        .description(c.getDescription())
                        .build())
                .collect(Collectors.toList());
    }

    @Override
    public CompetitionResponse getCompetitionById(Long competitionId) {
        // 단건 조회. 존재하지 않으면 404 예외 발생
        Competition c = competitionRepository.findById(competitionId)
                .orElseThrow(() -> new CustomRuntimeException(ExceptionCode.COMPETITION_NOT_FOUND));

        return CompetitionResponse.builder()
                .competitionId(c.getCompetitionId())
                .startTime(c.getStartTime())
                .endTime(c.getEndTime())
                .name(c.getName())
                .description(c.getDescription())
                .build();
    }
}


