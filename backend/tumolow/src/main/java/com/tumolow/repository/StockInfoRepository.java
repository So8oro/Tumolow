package com.tumolow.repository;

import com.tumolow.dto.StockInfo;
import com.tumolow.dto.external.DbRestMultiPriceResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class StockInfoRepository {

    private final Map<String, StockInfo> stockInfoMap = new ConcurrentHashMap<>();

    public void upsertStockInfo(StockInfo stockInfo) {
        StockInfo existingInfo = stockInfoMap.get(stockInfo.getStockCode());
        if (existingInfo == null){
            stockInfoMap.put(stockInfo.getStockCode(), stockInfo);
        } else {
            StockInfo mergedInfo = StockInfo.builder()
                    .stockCode(stockInfo.getStockCode())
                    .price(stockInfo.getPrice() != null ? stockInfo.getPrice() : existingInfo.getPrice())
                    .high(stockInfo.getHigh() != null ? stockInfo.getHigh() : existingInfo.getHigh())
                    .low(stockInfo.getLow() != null ? stockInfo.getLow() : existingInfo.getLow())
                    .open(stockInfo.getOpen() != null ? stockInfo.getOpen() : existingInfo.getOpen())
                    .standard(stockInfo.getStandard() != null ? stockInfo.getStandard() : existingInfo.getStandard())
                    .change(stockInfo.getChange() != null ? stockInfo.getChange() : existingInfo.getChange())
                    .changeRate(stockInfo.getChangeRate() != null ? stockInfo.getChangeRate() : existingInfo.getChangeRate())
                    .volume(stockInfo.getVolume() != null ? stockInfo.getVolume() : existingInfo.getVolume())
                    .amount(stockInfo.getAmount() != null ? stockInfo.getAmount() : existingInfo.getAmount())
                    .baseTime(stockInfo.getBaseTime() != null ? stockInfo.getBaseTime() : existingInfo.getBaseTime())
                    .build();
            stockInfoMap.put(stockInfo.getStockCode(), mergedInfo);
        }
    }

    public void upsertMultipleStockInfos(List<StockInfo> stockList) {
        stockList.forEach(this::upsertStockInfo);
    }

    public void upsertMultipleStockInfos(Map<String, StockInfo> stockMap) {
        stockMap.values().forEach(this::upsertStockInfo);
    }

    public void upsertMultiplePriceItems(List<DbRestMultiPriceResponse.MultiPriceItem> multiPriceItems) {
        multiPriceItems.forEach(multiPriceItem -> {
            StockInfo stockInfo = convertMultiPriceItemToStockInfo(multiPriceItem);
            upsertStockInfo(stockInfo);
        });
    }

    private StockInfo convertMultiPriceItemToStockInfo(DbRestMultiPriceResponse.MultiPriceItem multiPriceItem) {
        return StockInfo.builder()
                .stockCode(multiPriceItem.getStockCode())
                .price(multiPriceItem.getPrice())
                .high(multiPriceItem.getHigh())
                .low(multiPriceItem.getLow())
                .open(multiPriceItem.getOpen())
                .standard(multiPriceItem.getStandard())
                .change(multiPriceItem.getChange())
                .changeRate(multiPriceItem.getChangeRate())
                .build();
    }

    public Optional<StockInfo> findByStockCode(String stockCode) {
        return Optional.ofNullable(stockInfoMap.get(stockCode));
    }

    public List<StockInfo> findByMultipleStockCodes(List<String> stockCodes) {
        return stockCodes.stream()
                .map(stockInfoMap::get)
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
    }

    public List<StockInfo> findAll() {
        return new ArrayList<>(stockInfoMap.values());
    }

    public void deleteByStockCode(String stockCode) {
        stockInfoMap.remove(stockCode);
    }
}
