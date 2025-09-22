package com.tumolow.controller;

import com.tumolow.dto.StockInfo;
import com.tumolow.dto.response.RankingResponse;
import com.tumolow.exception.stock.StockException;
import com.tumolow.service.RankingService;
import com.tumolow.service.StockInfoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/stocks")
@RequiredArgsConstructor
public class StockController {

    private final StockInfoService stockInfoService;
    private final RankingService rankingService;

    @GetMapping("{stockCode}/latest")
    public ResponseEntity<StockInfo> getLatestStockInfo(@PathVariable String stockCode) {
        Optional<StockInfo> stockInfo = stockInfoService.getStockInfo(stockCode);

        if (stockInfo.isEmpty()) {
            // TODO: 예외처리 StockService에서 처리하도록 수정 필요
            throw StockException.stockNotFound();
        }

        return ResponseEntity.ok(stockInfo.get());
    }

    @GetMapping("ranking")
    public ResponseEntity<RankingResponse> getStockRankList(@RequestParam("sortBy") String sortBy) {
        long baseTime = rankingService.getBaseTime();
        List<StockInfo> list = rankingService.getStockRanking(sortBy);
        RankingResponse response = RankingResponse.builder()
                .baseTime(baseTime)
                .criteria(new RankingResponse.Criteria(sortBy))
                .count(list.size())
                .out(list)
                .build();

        return ResponseEntity.ok(response);
    }
}
