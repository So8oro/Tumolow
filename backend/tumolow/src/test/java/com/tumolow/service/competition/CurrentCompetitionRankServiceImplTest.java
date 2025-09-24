package com.tumolow.service.competition;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;

import com.tumolow.entity.CompetitionRankEntry;
import com.tumolow.repository.CompetitionRankRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class CurrentCompetitionRankServiceImplTest {

    @Mock
    private CompetitionRankRepository repository;

    @InjectMocks
    private CurrentCompetitionRankServiceImpl service;

    @Test
    @DisplayName("최신 baseTime의 Top10과 내 랭크를 반환")
    void getCurrentRank_ShouldReturnTop10AndMy() {
        long baseTime = 1000L;
        Long userId = 99L;

        given(repository.findLatestBaseTime()).willReturn(Optional.of(baseTime));
        given(repository.findTop10ByBaseTimeOrderByRankAsc(baseTime)).willReturn(List.of(
                CompetitionRankEntry.builder().baseTime(baseTime).rank(1).userId(1L).nickname("u1").totalAssets(10L).returnRate(1.0).build()
        ));
        given(repository.findByBaseTimeAndUserId(baseTime, userId)).willReturn(Optional.of(
                CompetitionRankEntry.builder().baseTime(baseTime).rank(15).userId(userId).nickname("me").totalAssets(5L).returnRate(0.5).build()
        ));

        var res = service.getCurrentRank(userId);
        assertThat(res.baseTime()).isEqualTo(baseTime);
        assertThat(res.Out()).hasSize(1);
        assertThat(res.my()).isNotNull();
        assertThat(res.my().rank()).isEqualTo(15);
    }

    @Test
    @DisplayName("랭크 데이터가 없으면 빈 응답")
    void getCurrentRank_Empty() {
        given(repository.findLatestBaseTime()).willReturn(Optional.empty());

        var res = service.getCurrentRank(1L);
        assertThat(res.Out()).isEmpty();
        assertThat(res.my()).isNull();
        assertThat(res.baseTime()).isEqualTo(0L);
    }

    @Test
    @DisplayName("userId가 null이면 my=null로 반환")
    void getCurrentRank_NullUserId_ShouldReturnMyNull() {
        long baseTime = 2000L;

        given(repository.findLatestBaseTime()).willReturn(Optional.of(baseTime));
        given(repository.findTop10ByBaseTimeOrderByRankAsc(baseTime)).willReturn(List.of(
                CompetitionRankEntry.builder().baseTime(baseTime).rank(1).userId(1L).nickname("u1").totalAssets(10L).returnRate(1.0).build()
        ));

        var res = service.getCurrentRank(null);
        assertThat(res.baseTime()).isEqualTo(baseTime);
        assertThat(res.Out()).hasSize(1);
        assertThat(res.my()).isNull();
    }
}


