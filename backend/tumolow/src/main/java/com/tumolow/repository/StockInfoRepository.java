package com.tumolow.repository;

import com.tumolow.dto.StockInfo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class StockInfoRepository {

    private final Map<String, StockInfo> stockInfoMap = new ConcurrentHashMap<>();

    public void upsertStockInfo(StockInfo stockInfo) {
        StockInfo exsitingInfo = stockInfoMap.get(stockInfo.getStockCode());
        if (exsitingInfo == null){
            stockInfoMap.put(stockInfo.getStockCode(), stockInfo);
        } else {
            StockInfo mergedInfo = StockInfo.builder()
                    .stockCode(stockInfo.getStockCode())
                    .price(stockInfo.getPrice() != null ? stockInfo.getPrice() : exsitingInfo.getPrice())
                    .high(stockInfo.getHigh() != null ? stockInfo.getHigh() : exsitingInfo.getHigh())
                    .low(stockInfo.getLow() != null ? stockInfo.getLow() : exsitingInfo.getLow())
                    .open(stockInfo.getOpen() != null ? stockInfo.getOpen() : exsitingInfo.getOpen())
                    .standard(stockInfo.getStandard() != null ? stockInfo.getStandard() : exsitingInfo.getStandard())
                    .change(stockInfo.getChange() != null ? stockInfo.getChange() : exsitingInfo.getChange())
                    .changeRate(stockInfo.getChangeRate() != null ? stockInfo.getChangeRate() : exsitingInfo.getChangeRate())
                    .volume(stockInfo.getVolume() != null ? stockInfo.getVolume() : exsitingInfo.getVolume())
                    .amount(stockInfo.getAmount() != null ? stockInfo.getAmount() : exsitingInfo.getAmount())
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

    public Optional<StockInfo> findByStockCode(String stockCode) {
        return Optional.ofNullable(stockInfoMap.get(stockCode));
    }

    public List<StockInfo> findByMultipleStockCodes(List<String> stockCodes) {
        return stockCodes.stream()
                .map(stockInfoMap::get)
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
    }

    public void deleteByStockCode(String stockCode) {
        stockInfoMap.remove(stockCode);
    }
}
