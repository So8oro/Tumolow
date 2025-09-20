package com.tumolow.controller;

import com.tumolow.dto.StockInfo;
import com.tumolow.exception.stock.StockException;
import com.tumolow.service.StockInfoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Optional;

@RestController
@RequestMapping("/api/stocks")
@RequiredArgsConstructor
public class StockController {

    private final StockInfoService stockInfoService;

    @GetMapping("{stockCode}/latest")
    public ResponseEntity<StockInfo> getLatestStockInfo(@PathVariable String stockCode) {
        Optional<StockInfo> stockInfo = stockInfoService.getStockInfo(stockCode);

        if (stockInfo.isEmpty()) {
            // TODO: 예외처리 StockService에서 처리하도록 수정 필요
            throw StockException.stockNotFound();
        }

        return ResponseEntity.ok(stockInfo.get());
    }

}
