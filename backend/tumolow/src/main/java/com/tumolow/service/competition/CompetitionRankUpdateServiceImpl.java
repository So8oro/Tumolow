package com.tumolow.service.competition;

import com.tumolow.dto.StockInfo;
import com.tumolow.entity.CompetitionRankEntry;
import com.tumolow.entity.HoldingItem;
import com.tumolow.entity.User;
import com.tumolow.repository.CompetitionRankRepository;
import com.tumolow.repository.HoldingItemRepository;
import com.tumolow.repository.UserRepository;
import com.tumolow.service.StockInfoService;
import com.tumolow.service.cashbalance.CashBalanceService;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * CompetitionRankUpdateServiceImpl
 *
 * - 10분마다 모든 사용자에 대해 총자산/수익률을 계산하고 랭킹을 저장합니다.
 */
@Service
@RequiredArgsConstructor
public class CompetitionRankUpdateServiceImpl implements CompetitionRankUpdateService {

    private static final long STARTING_ASSETS = 10_000_000L;

    private final UserRepository userRepository;
    private final HoldingItemRepository holdingItemRepository;
    private final CashBalanceService cashBalanceService;
    private final StockInfoService stockInfoService;
    private final CompetitionRankRepository competitionRankRepository;

    @Override
    @Transactional
    @Scheduled(cron = "0 */10 * * * *")
    public void aggregateAndSaveRanks() {
        long baseTime = System.currentTimeMillis();

        List<User> users = userRepository.findAll().stream()
                .filter(u -> !u.isDeleted())
                .collect(Collectors.toList());

        // 가격 조회 최적화: 사용자 전체 보유 종목 코드를 모아서 한번에 조회
        Map<Long, List<HoldingItem>> userHoldings = new HashMap<>();
        List<String> allCodes = new ArrayList<>();
        for (User u : users) {
            List<HoldingItem> list = holdingItemRepository.findAllByUserId(u.getUserId());
            userHoldings.put(u.getUserId(), list);
            for (HoldingItem hi : list) {
                allCodes.add(hi.getStockCode());
            }
        }
        List<String> distinctCodes = allCodes.stream().distinct().collect(Collectors.toList());
        Map<String, Long> codeToPrice = new HashMap<>();
        if (!distinctCodes.isEmpty()) {
            List<StockInfo> infos = stockInfoService.getMultipleStockInfos(distinctCodes);
            for (StockInfo si : infos) {
                codeToPrice.put(si.getStockCode(), si.getPrice());
            }
        }

        // 사용자별 총자산 계산
        List<CompetitionRankEntry> snapshot = new ArrayList<>();
        for (User u : users) {
            long cash = cashBalanceService.getCashBalance(u.getUserId());
            long holdingsValue = 0L;
            List<HoldingItem> list = userHoldings.getOrDefault(u.getUserId(), List.of());
            for (HoldingItem hi : list) {
                long price = Optional.ofNullable(codeToPrice.get(hi.getStockCode())).orElse(0L);
                holdingsValue += price * hi.getQty();
            }
            long totalAssets = cash + holdingsValue;
            double returnRate = calculateReturnRate(totalAssets);

            snapshot.add(CompetitionRankEntry.builder()
                    .baseTime(baseTime)
                    .rank(0) // 임시, 정렬 후 채움
                    .userId(u.getUserId())
                    .nickname(u.getNickname())
                    .totalAssets(totalAssets)
                    .returnRate(returnRate)
                    .build());
        }

        // 정렬 및 rank 부여: totalAssets desc, userId asc
        snapshot.sort(Comparator.comparing(CompetitionRankEntry::getTotalAssets).reversed()
                .thenComparing(CompetitionRankEntry::getUserId));
        int r = 1;
        for (int i = 0; i < snapshot.size(); i++) {
            CompetitionRankEntry e = snapshot.get(i);
            snapshot.set(i, CompetitionRankEntry.builder()
                    .id(e.getId())
                    .baseTime(e.getBaseTime())
                    .rank(r++)
                    .userId(e.getUserId())
                    .nickname(e.getNickname())
                    .totalAssets(e.getTotalAssets())
                    .returnRate(e.getReturnRate())
                    .build());
        }

        competitionRankRepository.saveAll(snapshot);
    }

    private double calculateReturnRate(long totalAssets) {
        BigDecimal diff = BigDecimal.valueOf(totalAssets - STARTING_ASSETS);
        BigDecimal rate = diff.divide(BigDecimal.valueOf(STARTING_ASSETS), 6, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100));
        return rate.setScale(2, RoundingMode.HALF_UP).doubleValue();
    }
}


