package com.tumolow.service;

import com.tumolow.constants.StockSymbols;
import com.tumolow.dto.ExecEvent;
import com.tumolow.dto.ExecInfo;
import com.tumolow.dto.StockInfo;
import com.tumolow.dto.external.DbRestMultiPriceResponse;
import com.tumolow.infrastructure.DbRestClient;
import com.tumolow.repository.StockInfoRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class StockInfoService {

    private final StockInfoRepository stockInfoRepository;
    private final DbRestClient dbRestClient;

    @EventListener
    public void handleExecEvent(ExecEvent execEvent) {
        StockInfo stockInfo = convertExecInfoToStockInfo(execEvent.getExecInfo());
        stockInfoRepository.upsertStockInfo(stockInfo);
    }

    public Optional<StockInfo> getStockInfo(String stockCode) {
        Optional<StockInfo> cachedStock = stockInfoRepository.findByStockCode(stockCode);

        if (cachedStock.isEmpty()) {
            if (isInvalidStockCode(stockCode)) {
                throw new IllegalArgumentException("유효하지 않은 주식 코드입니다");
            }

            // Cache Miss : 캐시에 없으면 외부 API에서 모든 주식 데이터를 가져와서 캐시에 저장
            List<DbRestMultiPriceResponse.MultiPriceItem> multiPriceItems = dbRestClient.getMultiPrice();
            stockInfoRepository.upsertMultiplePriceItems(multiPriceItems);
            return stockInfoRepository.findByStockCode(stockCode);
        }
        // Cache Hit
        return cachedStock;
    }

    @PostConstruct
    public void initStockInfoData() {
        try {
            log.info("Initializing stock info data at application startup");
            List<DbRestMultiPriceResponse.MultiPriceItem> multiPriceItems = dbRestClient.getMultiPrice();
            stockInfoRepository.upsertMultiplePriceItems(multiPriceItems);
            log.info("Successfully initialized {} stock info items", multiPriceItems.size());
        } catch (Exception e) {
            log.error("Failed to initialize stock info data", e);
        }
    }

    public List<StockInfo> getMultipleStockInfos(List<String> stockCodes) {
        return stockInfoRepository.findByMultipleStockCodes(stockCodes);
    }

    private StockInfo convertExecInfoToStockInfo(ExecInfo execInfo) {
        return StockInfo.builder()
                .stockCode(execInfo.getStockCode())
                .price(execInfo.getPrice())
                .high(execInfo.getHigh())
                .low(execInfo.getLow())
                .open(execInfo.getOpen())
                .standard(execInfo.getStandard())
                .change(execInfo.getChange())
                .changeRate(execInfo.getChangeRate())
                .volume(execInfo.getVolume())
                .amount(execInfo.getAmount())
                .baseTime(execInfo.getBaseTime())
                .build();
    }

    private boolean isInvalidStockCode(String stockCode) {
        for (List<String> list : StockSymbols.ALL_GROUPS) {
            if (list.contains(stockCode)) {
                return false;
            }
        }
        return true;
    }

}
