package com.tumolow.service.mywatchlist;

import com.tumolow.dto.StockInfo;
import com.tumolow.dto.response.mywatchlist.MyWatchlistOutResponse;
import com.tumolow.dto.response.mywatchlist.WatchlistEntry;
import com.tumolow.dto.response.mywatchlist.WatchlistStockResponse;
import com.tumolow.entity.WatchlistItem;
import com.tumolow.repository.WatchlistItemRepository;
import com.tumolow.service.StockInfoService;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * MyWatchlistServiceImpl
 *
 * - 관심 종목 목록 조회/추가/삭제 구현체입니다.
 */
@Service
@RequiredArgsConstructor
public class MyWatchlistServiceImpl implements MyWatchlistService {

    private final WatchlistItemRepository watchlistItemRepository;
    private final StockInfoService stockInfoService;

    @Override
    @Transactional(readOnly = true)
    public MyWatchlistOutResponse getMyWatchlist(Long userId) {
        List<WatchlistItem> items = watchlistItemRepository.findAllByUserId(userId);
        List<String> codes = items.stream().map(WatchlistItem::getStockCode).toList();

        // 빠른 경로: 관심 종목이 비어있으면 빈 Out
        if (codes.isEmpty()) {
            return new MyWatchlistOutResponse(List.of());
        }

        // 단순화: 각 코드에 대해 단건 조회(getStockInfo)로 매핑합니다.
        // - getStockInfo는 캐시 미스 시 외부 멀티 API를 1회 호출하여 캐시를 채웁니다.
        List<WatchlistEntry> entries = new ArrayList<>();
        for (String code : codes) {
            Optional<StockInfo> siOpt = stockInfoService.getStockInfo(code);
            siOpt.ifPresent(si -> entries.add(new WatchlistEntry(
                    code,
                    si.getPrice(),
                    si.getChange(),
                    si.getChangeRate()
            )));
        }

        return new MyWatchlistOutResponse(entries);
    }

    @Override
    @Transactional
    public WatchlistStockResponse addToWatchlist(Long userId, String stockCode) {
        if (stockCode == null || stockCode.isBlank()) {
            throw new IllegalArgumentException("stockCode는 필수입니다");
        }
        if (!watchlistItemRepository.existsByUserIdAndStockCode(userId, stockCode)) {
            watchlistItemRepository.save(WatchlistItem.builder()
                    .userId(userId)
                    .stockCode(stockCode)
                    .build());
        }
        return new WatchlistStockResponse(stockCode);
    }

    @Override
    @Transactional
    public WatchlistStockResponse removeFromWatchlist(Long userId, String stockCode) {
        if (stockCode == null || stockCode.isBlank()) {
            throw new IllegalArgumentException("stockCode는 필수입니다");
        }
        watchlistItemRepository.deleteByUserIdAndStockCode(userId, stockCode);
        return new WatchlistStockResponse(stockCode);
    }
}


