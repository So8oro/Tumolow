package com.example.realtimestock.controller;

import com.example.realtimestock.model.*;
import com.example.realtimestock.service.StockDataService;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/stock")
@CrossOrigin(origins = "*")
public class LongPollingController {
    
    private final StockDataService stockDataService;
    private final Counter longPollingRequestCounter;
    private final Timer longPollingTimer;
    
    @Autowired
    public LongPollingController(StockDataService stockDataService, MeterRegistry meterRegistry) {
        this.stockDataService = stockDataService;
        this.longPollingRequestCounter = Counter.builder("long_polling_requests")
            .description("Number of long polling requests received")
            .register(meterRegistry);
        this.longPollingTimer = Timer.builder("long_polling_duration")
            .description("Duration of long polling requests")
            .register(meterRegistry);
    }
    
    @GetMapping("/longpolling")
    public ResponseEntity<Map<String, Object>> getStockDataLongPolling(
            @RequestParam(defaultValue = "5") int executionCount,
            @RequestParam(defaultValue = "30000") long timeoutMs,
            @RequestParam(defaultValue = "true") boolean includeOrderBook,
            @RequestParam(defaultValue = "true") boolean includeBasicInfo) {
        
        longPollingRequestCounter.increment();
        
        try {
            return longPollingTimer.recordCallable(() -> {
                Map<String, Object> response = new HashMap<>();
                
                // Wait for executions with timeout
                List<StockExecution> executions = stockDataService.waitForExecutions(executionCount, timeoutMs);
                response.put("executions", executions);
                
                // Wait for orderbook if requested
                if (includeOrderBook) {
                    OrderBook orderBook = stockDataService.waitForOrderBook(Math.min(timeoutMs, 5000));
                    response.put("orderbook", orderBook);
                }
                
                // Get basic info if requested (immediate, no waiting)
                if (includeBasicInfo) {
                    List<StockBasicInfo> basicInfo = stockDataService.getBasicInfo();
                    response.put("basicInfo", basicInfo);
                }
                
                long serverTimestamp = System.currentTimeMillis();
                response.put("serverTimestamp", serverTimestamp);
                response.put("timestamp", serverTimestamp);
                response.put("method", "longpolling");
                response.put("executionCount", executions.size());
                
                return ResponseEntity.ok(response);
            });
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
    
    @GetMapping("/longpolling/executions")
    public ResponseEntity<List<StockExecution>> getExecutionsLongPolling(
            @RequestParam(defaultValue = "5") int count,
            @RequestParam(defaultValue = "30000") long timeoutMs) {
        
        longPollingRequestCounter.increment();
        
        try {
            return longPollingTimer.recordCallable(() -> {
                List<StockExecution> executions = stockDataService.waitForExecutions(count, timeoutMs);
                return ResponseEntity.ok(executions);
            });
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
    
    @GetMapping("/longpolling/orderbook")
    public ResponseEntity<OrderBook> getOrderBookLongPolling(
            @RequestParam(defaultValue = "30000") long timeoutMs) {
        
        longPollingRequestCounter.increment();
        
        try {
            return longPollingTimer.recordCallable(() -> {
                OrderBook orderBook = stockDataService.waitForOrderBook(timeoutMs);
                if (orderBook != null) {
                    return ResponseEntity.ok(orderBook);
                } else {
                    return ResponseEntity.noContent().build();
                }
            });
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}