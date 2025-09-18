package com.tumolow.service.competition;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;

import com.tumolow.dto.response.competition.CompetitionResponse;
import com.tumolow.entity.Competition;
import com.tumolow.exception.CustomRuntimeException;
import com.tumolow.exception.ExceptionCode;
import com.tumolow.repository.CompetitionRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/**
 * 이 테스트는 서비스 단위 테스트입니다.
 * - @ExtendWith(MockitoExtension.class): Mockito 확장을 통해 목 객체 주입/검증을 사용합니다.
 * - Repository는 Mock으로 대체하여 서비스의 매핑 로직만 검증합니다.
 */
@ExtendWith(MockitoExtension.class)
class CompetitionServiceImplTest {

    @Mock
    private CompetitionRepository competitionRepository;

    @InjectMocks
    private CompetitionServiceImpl competitionService;

    /**
     * 테스트용 Competition 엔티티 팩토리 메서드.
     * - 시간 값은 epoch millisecond(Long) 그대로 사용합니다.
     */
    private Competition createCompetition(Long id, String name, String desc, Long start, Long end) {
        return Competition.builder()
                .competitionId(id)
                .name(name)
                .description(desc)
                .startTime(start)
                .endTime(end)
                .build();
    }

    @Test
    @DisplayName("모든 대회 조회 시 DTO 매핑 및 endTime null 처리 검증")
    void getAllCompetitions_ShouldMapEntitiesToDto_WithNullEndTimeHandling() {
        Competition c1 = createCompetition(1L, "천하제일 모투대회", "제 1회 대회", 1649515654379L, 1649519654379L);
        Competition c2 = createCompetition(2L, "모투대잔치", "제 2회 대회", 1649529654379L, null);

        given(competitionRepository.findAll()).willReturn(List.of(c1, c2));

        List<CompetitionResponse> result = competitionService.getAllCompetitions();

        assertThat(result).hasSize(2);

        CompetitionResponse r1 = result.get(0);
        assertThat(r1.getCompetitionId()).isEqualTo(1L);
        assertThat(r1.getStartTime()).isEqualTo(1649515654379L);
        assertThat(r1.getEndTime()).isEqualTo(1649519654379L);
        assertThat(r1.getName()).isEqualTo("천하제일 모투대회");
        assertThat(r1.getDescription()).isEqualTo("제 1회 대회");

        CompetitionResponse r2 = result.get(1);
        assertThat(r2.getCompetitionId()).isEqualTo(2L);
        assertThat(r2.getStartTime()).isEqualTo(1649529654379L);
        assertThat(r2.getEndTime()).isNull();
        assertThat(r2.getName()).isEqualTo("모투대잔치");
        assertThat(r2.getDescription()).isEqualTo("제 2회 대회");
    }

    @Test
    @DisplayName("단일 대회 조회 성공: 엔티티를 DTO로 매핑")
    void getCompetitionById_ShouldReturnMappedDto() {
        Competition c1 = createCompetition(12345L, "모투대잔치", "제 2회 대회", 1649519654379L, 1649819654379L);
        given(competitionRepository.findById(12345L)).willReturn(Optional.of(c1));

        CompetitionResponse result = competitionService.getCompetitionById(12345L);

        assertThat(result.getCompetitionId()).isEqualTo(12345L);
        assertThat(result.getStartTime()).isEqualTo(1649519654379L);
        assertThat(result.getEndTime()).isEqualTo(1649819654379L);
        assertThat(result.getName()).isEqualTo("모투대잔치");
        assertThat(result.getDescription()).isEqualTo("제 2회 대회");
    }

    @Test
    @DisplayName("단일 대회 조회 실패: 존재하지 않으면 CustomRuntimeException(COMPETITION_NOT_FOUND)")
    void getCompetitionById_NotFound_ShouldThrow() {
        given(competitionRepository.findById(999L)).willReturn(Optional.empty());

        try {
            competitionService.getCompetitionById(999L);
        } catch (CustomRuntimeException e) {
            assertThat(e.getExceptionCode()).isEqualTo(ExceptionCode.COMPETITION_NOT_FOUND);
        }
    }
}


