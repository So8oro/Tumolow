package com.tumolow.repository;

import com.tumolow.entity.CompetitionRankEntry;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface CompetitionRankRepository extends JpaRepository<CompetitionRankEntry, Long> {

    @Query("select max(e.baseTime) from CompetitionRankEntry e")
    Optional<Long> findLatestBaseTime();

    List<CompetitionRankEntry> findTop10ByBaseTimeOrderByRankAsc(Long baseTime);

    Optional<CompetitionRankEntry> findByBaseTimeAndUserId(Long baseTime, Long userId);

    List<CompetitionRankEntry> findAllByBaseTimeOrderByTotalAssetsDescUserIdAsc(Long baseTime);
}


