package com.example.realtimestock.websocket;

import com.example.realtimestock.model.*;
import com.example.realtimestock.service.StockDataService;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.*;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

@Component
public class StockDataWebSocketHandler implements WebSocketHandler {
    
    private final StockDataService stockDataService;
    private final ObjectMapper objectMapper;
    private final Counter webSocketConnectionCounter;
    private final Counter webSocketMessagesSentCounter;
    
    private final ConcurrentHashMap<String, WebSocketSession> sessions = new ConcurrentHashMap<>();
    private final ScheduledExecutorService executor = Executors.newScheduledThreadPool(2);
    
    @Autowired
    public StockDataWebSocketHandler(StockDataService stockDataService, MeterRegistry meterRegistry) {
        this.stockDataService = stockDataService;
        this.objectMapper = new ObjectMapper();
        this.webSocketConnectionCounter = Counter.builder("websocket_connections")
            .description("Number of WebSocket connections established")
            .register(meterRegistry);
        this.webSocketMessagesSentCounter = Counter.builder("websocket_messages_sent")
            .description("Number of WebSocket messages sent")
            .register(meterRegistry);
        
        // Register as listeners for immediate data broadcasting
        setupImmediateListeners();
        
        // Start broadcasting scheduler for basic info and heartbeat only
        startBroadcasting();
    }
    
    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        sessions.put(session.getId(), session);
        webSocketConnectionCounter.increment();
        
        // Send welcome message
        String welcomeMessage = objectMapper.writeValueAsString(Map.of(
            "type", "connected",
            "message", "Connected to WebSocket stock data stream",
            "sessionId", session.getId(),
            "timestamp", System.currentTimeMillis()
        ));
        
        session.sendMessage(new TextMessage(welcomeMessage));
    }
    
    @Override
    public void handleMessage(WebSocketSession session, WebSocketMessage<?> message) throws Exception {
        if (message instanceof TextMessage textMessage) {
            String payload = textMessage.getPayload();
            
            try {
                // Parse client message to handle subscriptions
                Map<String, Object> clientMessage = objectMapper.readValue(payload, Map.class);
                String command = (String) clientMessage.get("command");
                
                switch (command) {
                    case "subscribe":
                        handleSubscribe(session, clientMessage);
                        break;
                    case "unsubscribe":
                        handleUnsubscribe(session, clientMessage);
                        break;
                    case "ping":
                        sendPong(session);
                        break;
                    default:
                        sendError(session, "Unknown command: " + command);
                }
            } catch (Exception e) {
                sendError(session, "Invalid message format: " + e.getMessage());
            }
        }
    }
    
    @Override
    public void handleTransportError(WebSocketSession session, Throwable exception) throws Exception {
        sessions.remove(session.getId());
    }
    
    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus closeStatus) throws Exception {
        sessions.remove(session.getId());
    }
    
    @Override
    public boolean supportsPartialMessages() {
        return false;
    }
    
    private void handleSubscribe(WebSocketSession session, Map<String, Object> message) throws Exception {
        String type = (String) message.get("type");
        
        String responseMessage = objectMapper.writeValueAsString(Map.of(
            "type", "subscribed",
            "dataType", type != null ? type : "all",
            "timestamp", System.currentTimeMillis()
        ));
        
        session.sendMessage(new TextMessage(responseMessage));
    }
    
    private void handleUnsubscribe(WebSocketSession session, Map<String, Object> message) throws Exception {
        String type = (String) message.get("type");
        
        String responseMessage = objectMapper.writeValueAsString(Map.of(
            "type", "unsubscribed",
            "dataType", type != null ? type : "all",
            "timestamp", System.currentTimeMillis()
        ));
        
        session.sendMessage(new TextMessage(responseMessage));
    }
    
    private void sendPong(WebSocketSession session) throws Exception {
        String pongMessage = objectMapper.writeValueAsString(Map.of(
            "type", "pong",
            "timestamp", System.currentTimeMillis()
        ));
        
        session.sendMessage(new TextMessage(pongMessage));
    }
    
    private void sendError(WebSocketSession session, String error) throws Exception {
        String errorMessage = objectMapper.writeValueAsString(Map.of(
            "type", "error",
            "message", error,
            "timestamp", System.currentTimeMillis()
        ));
        
        session.sendMessage(new TextMessage(errorMessage));
    }
    
    private void setupImmediateListeners() {
        // Listen for immediate execution data
        stockDataService.addExecutionListener(executions -> {
            if (!sessions.isEmpty() && !executions.isEmpty()) {
                broadcastToAll("executions", executions);
            }
        });
        
        // Listen for immediate orderbook data
        stockDataService.addOrderBookListener(orderBook -> {
            if (!sessions.isEmpty() && orderBook != null) {
                broadcastToAll("orderbook", orderBook);
            }
        });
    }
    
    private void startBroadcasting() {
        // Broadcast basic info periodically (executions and orderbook are now immediate)
        executor.scheduleAtFixedRate(() -> {
            if (!sessions.isEmpty()) {
                List<StockBasicInfo> basicInfo = stockDataService.getBasicInfo();
                if (!basicInfo.isEmpty()) {
                    broadcastToAll("basicinfo", basicInfo);
                }
            }
        }, 5, 5, TimeUnit.SECONDS);
        
        // Send heartbeat every 30 seconds
        executor.scheduleAtFixedRate(() -> {
            if (!sessions.isEmpty()) {
                broadcastToAll("heartbeat", Map.of(
                    "activeConnections", sessions.size(),
                    "serverTime", System.currentTimeMillis()
                ));
            }
        }, 30, 30, TimeUnit.SECONDS);
    }
    
    private void broadcastToAll(String type, Object data) {
        if (sessions.isEmpty()) {
            return;
        }
        
        try {
            String message = objectMapper.writeValueAsString(Map.of(
                "type", type,
                "data", data,
                "timestamp", System.currentTimeMillis()
            ));
            
            TextMessage textMessage = new TextMessage(message);
            
            // Create a snapshot to avoid concurrent modification
            var sessionsCopy = Map.copyOf(sessions);
            
            sessionsCopy.forEach((sessionId, session) -> {
                if (session.isOpen()) {
                    try {
                        session.sendMessage(textMessage);
                        webSocketMessagesSentCounter.increment();
                    } catch (IOException e) {
                        // Remove failed session
                        sessions.remove(sessionId);
                        try {
                            session.close();
                        } catch (IOException ignored) {}
                    }
                } else {
                    // Remove closed session
                    sessions.remove(sessionId);
                }
            });
        } catch (Exception e) {
            // Log error in real application
            e.printStackTrace();
        }
    }
    
    public int getActiveConnectionsCount() {
        return sessions.size();
    }
}