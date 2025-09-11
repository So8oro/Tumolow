package com.example.realtimestock.service;

import com.example.realtimestock.model.*;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class StockDataGenerator {
    
    private static final String[] STOCK_CODES = {"005930", "000660", "035420", "051910", "068270"};
    private static final Map<String, Long> BASE_PRICES = Map.of(
        "005930", 70000L,  // Samsung Electronics
        "000660", 120000L, // SK Hynix  
        "035420", 300000L, // NAVER
        "051910", 950000L, // LG Chem
        "068270", 85000L   // Celltrion
    );
    
    private long execIdCounter = 1L;
    private long orderIdCounter = 1000L;

    public StockExecution generateStockExecution() {
        String stockCode = getRandomStockCode();
        long basePrice = BASE_PRICES.get(stockCode);
        
        // Price variation within ±5%
        long execPrice = basePrice + ThreadLocalRandom.current().nextLong(-basePrice/20, basePrice/20);
        int execQty = ThreadLocalRandom.current().nextInt(10, 1000);
        
        return new StockExecution(
            execIdCounter++,
            orderIdCounter++,
            stockCode,
            execPrice,
            execQty,
            execPrice * execQty,
            Instant.now().getEpochSecond()
        );
    }

    public OrderBook generateOrderBook(int levels) {
        String stockCode = getRandomStockCode();
        long basePrice = BASE_PRICES.get(stockCode);
        
        Map<String, OrderBookLevel> askLevels = new HashMap<>();
        Map<String, OrderBookLevel> buyLevels = new HashMap<>();
        
        for (int i = 1; i <= levels; i++) {
            // Ask prices (sell orders) - higher than base price
            long askPrice = basePrice + (i * 100);
            int askQty = ThreadLocalRandom.current().nextInt(100, 5000);
            int askDelta = ThreadLocalRandom.current().nextInt(-200, 200);
            askLevels.put(String.valueOf(i), new OrderBookLevel(askPrice, askQty, askDelta));
            
            // Buy prices (buy orders) - lower than base price  
            long buyPrice = basePrice - (i * 100);
            int buyQty = ThreadLocalRandom.current().nextInt(100, 5000);
            int buyDelta = ThreadLocalRandom.current().nextInt(-200, 200);
            buyLevels.put(String.valueOf(i), new OrderBookLevel(buyPrice, buyQty, buyDelta));
        }
        
        return new OrderBook(stockCode, Instant.now().toEpochMilli(), askLevels, buyLevels);
    }

    public StockBasicInfo generateStockBasicInfo() {
        String stockCode = getRandomStockCode();
        long basePrice = BASE_PRICES.get(stockCode);
        
        long currentPrice = basePrice + ThreadLocalRandom.current().nextLong(-basePrice/20, basePrice/20);
        long openPrice = basePrice + ThreadLocalRandom.current().nextLong(-basePrice/30, basePrice/30);
        long highPrice = Math.max(currentPrice, openPrice) + ThreadLocalRandom.current().nextLong(0, basePrice/50);
        long lowPrice = Math.min(currentPrice, openPrice) - ThreadLocalRandom.current().nextLong(0, basePrice/50);
        
        long change = currentPrice - basePrice;
        double changeRate = (double) change / basePrice * 100;
        
        long volume = ThreadLocalRandom.current().nextLong(1000000, 50000000);
        long amount = volume * currentPrice;
        
        return new StockBasicInfo(
            stockCode,
            currentPrice,
            highPrice,
            lowPrice,
            openPrice,
            basePrice,
            change,
            changeRate,
            volume,
            amount
        );
    }

    public List<StockExecution> generateStockExecutionBatch(int batchSize) {
        List<StockExecution> batch = new ArrayList<>();
        for (int i = 0; i < batchSize; i++) {
            batch.add(generateStockExecution());
        }
        return batch;
    }

    private String getRandomStockCode() {
        return STOCK_CODES[ThreadLocalRandom.current().nextInt(STOCK_CODES.length)];
    }
}