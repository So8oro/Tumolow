package com.tumolow.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tumolow.entity.Competition;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;
import com.tumolow.config.JpaAuditingConfig;

@DataJpaTest
@ActiveProfiles("test")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(JpaAuditingConfig.class)
class CompetitionRepositoryTest {

    @Autowired
    private CompetitionRepository competitionRepository;

    /**
     * 테스트용 대회 엔티티를 생성합니다.
     * - start/end는 epoch millisecond(Long) 그대로 사용합니다.
     */
    private Competition createCompetition(String name, String description, Long start, Long end) {
        return Competition.builder()
                .name(name)
                .description(description)
                .startTime(start)
                .endTime(end)
                .build();
    }

    @Test
    @DisplayName("대회 저장 후 전체 조회: 2건 반환 및 필드값 확인")
    void saveAndFindAllCompetitions() {
        Competition c1 = createCompetition("천하제일 모투대회", "제 1회 대회", 1649515654379L, 1649519654379L);
        Competition c2 = createCompetition("모투대잔치", "제 2회 대회", 1649529654379L, null);

        competitionRepository.save(c1);
        competitionRepository.save(c2);

        List<Competition> all = competitionRepository.findAll();
        assertEquals(2, all.size());

        Competition first = all.get(0);
        assertNotNull(first.getCompetitionId());
        assertNotNull(first.getName());
        assertNotNull(first.getDescription());
        assertNotNull(first.getStartTime());

        Competition second = all.get(1);
        assertNotNull(second.getCompetitionId());
        assertEquals("모투대잔치", second.getName());
        assertEquals("제 2회 대회", second.getDescription());
        assertEquals(1649529654379L, second.getStartTime());
        // 진행 중인 대회는 endTime 이 null 일 수 있습니다.
        assertTrue(second.getEndTime() == null);
    }

    @Test
    @DisplayName("findById: 존재하는 ID 조회 시 엔티티 반환")
    void findById_ShouldReturnEntity_WhenExists() {
        Competition c1 = createCompetition("천하제일 모투대회", "제 1회 대회", 1649515654379L, 1649519654379L);
        competitionRepository.save(c1);

        Long savedId = c1.getCompetitionId();
        assertNotNull(savedId);

        Optional<Competition> found = competitionRepository.findById(savedId);
        assertTrue(found.isPresent());
        assertEquals("천하제일 모투대회", found.get().getName());
        assertEquals("제 1회 대회", found.get().getDescription());
        assertEquals(1649515654379L, found.get().getStartTime());
        assertEquals(1649519654379L, found.get().getEndTime());
    }

    @Test
    @DisplayName("findById: 존재하지 않는 ID 조회 시 Optional.empty")
    void findById_ShouldReturnEmpty_WhenNotExists() {
        Optional<Competition> found = competitionRepository.findById(999999L);
        assertTrue(found.isEmpty());
    }
}


