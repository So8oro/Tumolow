package com.tumolow.service;

import com.tumolow.dto.StockInfo;
import com.tumolow.exception.stock.StockException;
import com.tumolow.repository.RankingRepository;
import com.tumolow.repository.StockInfoRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RankingService {

    private final RankingRepository rankingRepository;
    private final StockInfoRepository stockInfoRepository;

    // 정렬 기준 상수들 (Repository에서 이동)
    private static final Comparator<StockInfo> AMOUNT_COMPARATOR =
            Comparator.comparing(StockInfo::getAmount, Comparator.reverseOrder());
    private static final Comparator<StockInfo> VOLUME_COMPARATOR =
            Comparator.comparing(StockInfo::getVolume, Comparator.reverseOrder());
    private static final Comparator<StockInfo> GAINERS_COMPARATOR =
            Comparator.comparing(StockInfo::getChangeRate, Comparator.reverseOrder());
    private static final Comparator<StockInfo> LOSERS_COMPARATOR =
            Comparator.comparing(StockInfo::getChangeRate, Comparator.naturalOrder());

    public List<StockInfo> getStockRanking(String sortBy) throws StockException {
        log.debug("Received sortBy parameter: {}", sortBy);

        switch (sortBy) {
            case "amount":
                return rankingRepository.findTopStocksByAmount();
            case "volume":
                return rankingRepository.findTopStocksByVolume();
            case "gainers":
                return rankingRepository.findTopStocksByGainers();
            case "losers":
                return rankingRepository.findTopStocksByLosers();
            default:
                log.error("Invalid sortBy parameter: {}", sortBy);
                throw StockException.stockRankingQueryNotFound();
        }
    }

    public long getBaseTime(){
        return rankingRepository.findBaseTime();
    }

    // 스냅샷 업데이트 메서드 (비즈니스 로직)
    @Scheduled(fixedDelay = 500) // 500ms 마다 실행
    public void updateRankingSnapshot() {
        try {
            log.debug("Scheduling ranking snapshot");
            // 1. Repository에서 원본 데이터 조회
            List<StockInfo> allStocks = stockInfoRepository.findAll();

            // 2. Service에서 비즈니스 로직(정렬) 처리
            List<StockInfo> amountRanking = sortByAmount(allStocks);
            List<StockInfo> volumeRanking = sortByVolume(allStocks);
            List<StockInfo> gainersRanking = sortByGainers(allStocks);
            List<StockInfo> losersRanking = sortByLosers(allStocks);

            // 3. Repository에 정렬된 결과 저장
            rankingRepository.saveAmountRanking(amountRanking);
            rankingRepository.saveVolumeRanking(volumeRanking);
            rankingRepository.saveGainersRanking(gainersRanking);
            rankingRepository.saveLosersRanking(losersRanking);

            // 4. 스냅샷 교체
            rankingRepository.swapActiveSnapshot();
        } catch (Exception e) {
            log.error("Error updating ranking snapshot", e);
        }
    }

    // 정렬 비즈니스 로직들
    private List<StockInfo> sortByAmount(List<StockInfo> stocks) {
        return stocks.stream()
                .filter(stock -> stock.getAmount() != null)
                .sorted(AMOUNT_COMPARATOR)
                .collect(Collectors.toList());
    }

    private List<StockInfo> sortByVolume(List<StockInfo> stocks) {
        return stocks.stream()
                .filter(stock -> stock.getVolume() != null)
                .sorted(VOLUME_COMPARATOR)
                .collect(Collectors.toList());
    }

    private List<StockInfo> sortByGainers(List<StockInfo> stocks) {
        return stocks.stream()
                .filter(stock -> stock.getChangeRate() != null && stock.getChangeRate() > 0)
                .sorted(GAINERS_COMPARATOR)
                .collect(Collectors.toList());
    }

    private List<StockInfo> sortByLosers(List<StockInfo> stocks) {
        return stocks.stream()
                .filter(stock -> stock.getChangeRate() != null && stock.getChangeRate() < 0)
                .sorted(LOSERS_COMPARATOR)
                .collect(Collectors.toList());
    }

}
