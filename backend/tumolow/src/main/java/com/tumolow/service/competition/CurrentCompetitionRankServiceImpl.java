package com.tumolow.service.competition;

import com.tumolow.dto.response.competition.CurrentRankOutResponse;
import com.tumolow.dto.response.competition.MyRankResponse;
import com.tumolow.dto.response.competition.RankEntryResponse;
import com.tumolow.entity.CompetitionRankEntry;
import com.tumolow.repository.CompetitionRankRepository;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CurrentCompetitionRankServiceImpl implements CurrentCompetitionRankService {

    private final CompetitionRankRepository competitionRankRepository;

    @Override
    @Transactional(readOnly = true)
    public CurrentRankOutResponse getCurrentRank(Long userId) {
        Optional<Long> latestBaseTimeOpt = competitionRankRepository.findLatestBaseTime();
        if (latestBaseTimeOpt.isEmpty()) {
            return new CurrentRankOutResponse(List.of(), null, 0L);
        }
        Long baseTime = latestBaseTimeOpt.get();

        List<CompetitionRankEntry> top10 = competitionRankRepository.findTop10ByBaseTimeOrderByRankAsc(baseTime);
        List<RankEntryResponse> out = top10.stream()
                .map(e -> new RankEntryResponse(
                        e.getRank(), e.getUserId(), e.getNickname(), e.getTotalAssets(), e.getReturnRate()
                ))
                .collect(Collectors.toList());

        MyRankResponse my = null;   //비로그인 사용자일 경우 null
        if (userId != null) {
            my = competitionRankRepository.findByBaseTimeAndUserId(baseTime, userId)
                    .map(e -> new MyRankResponse(e.getRank(), e.getTotalAssets(), e.getReturnRate()))
                    .orElse(null);
        }

        return new CurrentRankOutResponse(out, my, baseTime);
    }
}


