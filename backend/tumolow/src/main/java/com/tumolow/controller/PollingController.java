package com.example.realtimestock.controller;

import com.example.realtimestock.model.*;
import com.example.realtimestock.service.StockDataService;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/stock")
@CrossOrigin(origins = "*")
public class PollingController {
    
    private final StockDataService stockDataService;
    private final Counter pollingRequestCounter;
    
    @Autowired
    public PollingController(StockDataService stockDataService, MeterRegistry meterRegistry) {
        this.stockDataService = stockDataService;
        this.pollingRequestCounter = Counter.builder("polling_requests")
            .description("Number of polling requests received")
            .register(meterRegistry);
    }
    
    @GetMapping("/polling")
    public ResponseEntity<Map<String, Object>> getStockDataPolling(
            @RequestParam(defaultValue = "10") int executionCount,
            @RequestParam(defaultValue = "true") boolean includeOrderBook,
            @RequestParam(defaultValue = "true") boolean includeBasicInfo) {
        
        pollingRequestCounter.increment();
        
        Map<String, Object> response = new HashMap<>();
        
        // Get latest executions
        List<StockExecution> executions = stockDataService.getLatestExecutions(executionCount);
        response.put("executions", executions);
        
        // Get latest orderbook if requested
        if (includeOrderBook) {
            OrderBook orderBook = stockDataService.getLatestOrderBook();
            response.put("orderbook", orderBook);
        }
        
        // Get basic info if requested
        if (includeBasicInfo) {
            List<StockBasicInfo> basicInfo = stockDataService.getBasicInfo();
            response.put("basicInfo", basicInfo);
        }
        
        long serverTimestamp = System.currentTimeMillis();
        response.put("serverTimestamp", serverTimestamp);
        response.put("timestamp", serverTimestamp);
        response.put("method", "polling");
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/polling/executions")
    public ResponseEntity<List<StockExecution>> getExecutionsPolling(
            @RequestParam(defaultValue = "10") int count) {
        
        pollingRequestCounter.increment();
        List<StockExecution> executions = stockDataService.getLatestExecutions(count);
        return ResponseEntity.ok(executions);
    }
    
    @GetMapping("/polling/orderbook")
    public ResponseEntity<OrderBook> getOrderBookPolling() {
        pollingRequestCounter.increment();
        OrderBook orderBook = stockDataService.getLatestOrderBook();
        if (orderBook != null) {
            return ResponseEntity.ok(orderBook);
        } else {
            return ResponseEntity.noContent().build();
        }
    }
    
    @GetMapping("/polling/basicinfo")
    public ResponseEntity<List<StockBasicInfo>> getBasicInfoPolling() {
        pollingRequestCounter.increment();
        List<StockBasicInfo> basicInfo = stockDataService.getBasicInfo();
        return ResponseEntity.ok(basicInfo);
    }
}