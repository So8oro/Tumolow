package com.tumolow.repository;

import static org.assertj.core.api.Assertions.assertThat;

import com.tumolow.config.JpaAuditingConfig;
import com.tumolow.entity.CompetitionRankEntry;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;

@DataJpaTest
@ActiveProfiles("test")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(JpaAuditingConfig.class)
class CompetitionRankRepositoryTest {

    @Autowired
    private CompetitionRankRepository repository;

    @Test
    @DisplayName("findLatestBaseTime: 가장 큰 baseTime 반환")
    void findLatestBaseTime_ShouldReturnMax() {
        repository.save(CompetitionRankEntry.builder().baseTime(100L).rank(1).userId(1L).nickname("u1").totalAssets(1L).returnRate(0.0).build());
        repository.save(CompetitionRankEntry.builder().baseTime(200L).rank(1).userId(2L).nickname("u2").totalAssets(1L).returnRate(0.0).build());

        Optional<Long> latest = repository.findLatestBaseTime();
        assertThat(latest).contains(200L);
    }

    @Test
    @DisplayName("findTop10ByBaseTimeOrderByRankAsc: 랭크 순으로 제한 조회")
    void findTop10_ShouldReturnOrdered() {
        long bt = 300L;
        for (int i = 1; i <= 12; i++) {
            repository.save(CompetitionRankEntry.builder().baseTime(bt).rank(i).userId((long) i).nickname("u"+i).totalAssets(1L).returnRate(0.0).build());
        }
        List<CompetitionRankEntry> list = repository.findTop10ByBaseTimeOrderByRankAsc(bt);
        assertThat(list).hasSize(10);
        assertThat(list.get(0).getRank()).isEqualTo(1);
        assertThat(list.get(9).getRank()).isEqualTo(10);
    }
}


