package com.example.realtimestock.controller;

import com.example.realtimestock.service.StockDataService;
import com.example.realtimestock.websocket.StockDataWebSocketHandler;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/monitoring")
@CrossOrigin(origins = "*")
public class MonitoringController {
    
    private final StockDataService stockDataService;
    private final StockDataWebSocketHandler webSocketHandler;
    
    @Autowired
    public MonitoringController(StockDataService stockDataService, 
                               StockDataWebSocketHandler webSocketHandler) {
        this.stockDataService = stockDataService;
        this.webSocketHandler = webSocketHandler;
    }
    
    @GetMapping("/status")
    public Map<String, Object> getSystemStatus() {
        return Map.of(
            "server", "Real-time Stock Data Simulation Server",
            "status", "running",
            "timestamp", System.currentTimeMillis(),
            "dataQueues", Map.of(
                "executionQueueSize", stockDataService.getExecutionQueue().size(),
                "orderBookQueueSize", stockDataService.getOrderBookQueue().size(),
                "hasExecutionData", stockDataService.hasExecutionData(),
                "hasOrderBookData", stockDataService.hasOrderBookData()
            ),
            "connections", Map.of(
                "webSocketConnections", webSocketHandler.getActiveConnectionsCount()
            )
        );
    }
    
    @GetMapping("/health")
    public Map<String, String> healthCheck() {
        return Map.of(
            "status", "UP",
            "timestamp", String.valueOf(System.currentTimeMillis())
        );
    }
}