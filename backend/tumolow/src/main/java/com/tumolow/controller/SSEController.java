package com.example.realtimestock.controller;

import com.example.realtimestock.model.*;
import com.example.realtimestock.service.StockDataService;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArraySet;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/stock")
@CrossOrigin(origins = "*")
public class SSEController {
    
    private final StockDataService stockDataService;
    private final ObjectMapper objectMapper;
    private final Counter sseConnectionCounter;
    private final Counter sseMessagesSentCounter;
    
    private final CopyOnWriteArraySet<SseEmitter> allDataEmitters = new CopyOnWriteArraySet<>();
    private final CopyOnWriteArraySet<SseEmitter> executionEmitters = new CopyOnWriteArraySet<>();
    private final CopyOnWriteArraySet<SseEmitter> orderBookEmitters = new CopyOnWriteArraySet<>();
    private final ScheduledExecutorService executor = Executors.newScheduledThreadPool(2);
    
    @Autowired
    public SSEController(StockDataService stockDataService, MeterRegistry meterRegistry) {
        this.stockDataService = stockDataService;
        this.objectMapper = new ObjectMapper();
        this.sseConnectionCounter = Counter.builder("sse_connections")
            .description("Number of SSE connections established")
            .register(meterRegistry);
        this.sseMessagesSentCounter = Counter.builder("sse_messages_sent")
            .description("Number of SSE messages sent")
            .register(meterRegistry);
        
        // Register as listeners for immediate data broadcasting
        setupImmediateListeners();
        
        // Start broadcasting scheduler for basic info only
        startBroadcasting();
    }
    
    @GetMapping(value = "/sse", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamStockData(@RequestParam(defaultValue = "600000") long timeoutMs) {
        SseEmitter emitter = new SseEmitter(timeoutMs);
        sseConnectionCounter.increment();
        
        // Add emitter to the all-data set
        allDataEmitters.add(emitter);
        
        // Handle completion and timeout
        emitter.onCompletion(() -> allDataEmitters.remove(emitter));
        emitter.onTimeout(() -> allDataEmitters.remove(emitter));
        emitter.onError(throwable -> allDataEmitters.remove(emitter));
        
        // Send initial connection message
        try {
            emitter.send(SseEmitter.event()
                .name("connected")
                .data("Connected to stock data stream"));
        } catch (IOException e) {
            allDataEmitters.remove(emitter);
        }
        
        return emitter;
    }
    
    @GetMapping(value = "/sse/executions", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamExecutions(@RequestParam(defaultValue = "600000") long timeoutMs) {
        SseEmitter emitter = new SseEmitter(timeoutMs);
        sseConnectionCounter.increment();
        
        executionEmitters.add(emitter);
        emitter.onCompletion(() -> executionEmitters.remove(emitter));
        emitter.onTimeout(() -> executionEmitters.remove(emitter));
        emitter.onError(throwable -> executionEmitters.remove(emitter));
        
        return emitter;
    }
    
    @GetMapping(value = "/sse/orderbook", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamOrderBook(@RequestParam(defaultValue = "600000") long timeoutMs) {
        SseEmitter emitter = new SseEmitter(timeoutMs);
        sseConnectionCounter.increment();
        
        orderBookEmitters.add(emitter);
        emitter.onCompletion(() -> orderBookEmitters.remove(emitter));
        emitter.onTimeout(() -> orderBookEmitters.remove(emitter));
        emitter.onError(throwable -> orderBookEmitters.remove(emitter));
        
        return emitter;
    }
    
    private void setupImmediateListeners() {
        // Listen for immediate execution data
        stockDataService.addExecutionListener(executions -> {
            if (!executions.isEmpty()) {
                // Send to all-data emitters (they get everything)
                if (!allDataEmitters.isEmpty()) {
                    broadcastToEmitters(allDataEmitters, "executions", executions);
                }
                // Send ONLY to execution-only emitters (not to orderbook emitters)
                if (!executionEmitters.isEmpty()) {
                    broadcastToEmitters(executionEmitters, "executions", executions);
                }
            }
        });
        
        // Listen for immediate orderbook data  
        stockDataService.addOrderBookListener(orderBook -> {
            if (orderBook != null) {
                // Send to all-data emitters (they get everything)
                if (!allDataEmitters.isEmpty()) {
                    broadcastToEmitters(allDataEmitters, "orderbook", orderBook);
                }
                // Send ONLY to orderbook-only emitters (not to execution emitters)
                if (!orderBookEmitters.isEmpty()) {
                    broadcastToEmitters(orderBookEmitters, "orderbook", orderBook);
                }
            }
        });
    }
    
    private void startBroadcasting() {
        // Only broadcast basic info periodically (executions and orderbook are now immediate)
        executor.scheduleAtFixedRate(() -> {
            if (!allDataEmitters.isEmpty()) {
                List<StockBasicInfo> basicInfo = stockDataService.getBasicInfo();
                if (!basicInfo.isEmpty()) {
                    broadcastToEmitters(allDataEmitters, "basicinfo", basicInfo);
                }
            }
        }, 5, 5, TimeUnit.SECONDS);
    }
    
    private void broadcastToEmitters(CopyOnWriteArraySet<SseEmitter> emitters, String eventName, Object data) {
        if (emitters.isEmpty()) {
            return;
        }
        
        try {
            long serverTimestamp = System.currentTimeMillis();
            String jsonData = objectMapper.writeValueAsString(Map.of(
                "type", eventName,
                "data", data,
                "serverTimestamp", serverTimestamp,
                "timestamp", serverTimestamp
            ));
            
            // Create a copy to avoid concurrent modification
            var emittersCopy = new CopyOnWriteArraySet<>(emitters);
            
            for (SseEmitter emitter : emittersCopy) {
                try {
                    emitter.send(SseEmitter.event()
                        .name(eventName)
                        .data(jsonData));
                    sseMessagesSentCounter.increment();
                } catch (IOException e) {
                    // Remove failed emitter from all collections
                    emitters.remove(emitter);
                    allDataEmitters.remove(emitter);
                    executionEmitters.remove(emitter);
                    orderBookEmitters.remove(emitter);
                    try {
                        emitter.completeWithError(e);
                    } catch (Exception ignored) {}
                }
            }
        } catch (Exception e) {
            // Log error in real application
            e.printStackTrace();
        }
    }
    
    @GetMapping("/sse/status")
    public Map<String, Object> getSSEStatus() {
        return Map.of(
            "activeConnections", Map.of(
                "allData", allDataEmitters.size(),
                "executionsOnly", executionEmitters.size(),
                "orderBookOnly", orderBookEmitters.size(),
                "total", allDataEmitters.size() + executionEmitters.size() + orderBookEmitters.size()
            ),
            "hasExecutionData", stockDataService.hasExecutionData(),
            "hasOrderBookData", stockDataService.hasOrderBookData()
        );
    }
}