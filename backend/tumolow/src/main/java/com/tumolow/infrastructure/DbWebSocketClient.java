package com.tumolow.infrastructure;

import static com.tumolow.util.DbResponseParser.parseExecMessage;
import static com.tumolow.util.DbResponseParser.parseQuoteMessage;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tumolow.dto.ExecEvent;
import com.tumolow.dto.ExecInfo;
import com.tumolow.dto.QuoteEvent;
import com.tumolow.dto.QuoteInfo;
import com.tumolow.dto.external.DbWebSocketExecResponse;
import com.tumolow.dto.external.DbWebSocketQuoteResponse;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpHeaders;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.client.WebSocketConnectionManager;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;
import org.springframework.web.socket.handler.TextWebSocketHandler;

@Slf4j
@Profile("!test")
@RequiredArgsConstructor
public class DbWebSocketClient implements Runnable {
    private final String DB_WS_URL = "wss://openapi.dbsec.co.kr:7070";
    private final String DB_WS_URI = "/websocket";
    private final String DB_WS_DISCONNECT_URL = "https://openapi.dbsec.co.kr:8443";
    private final String DB_WS_DISCONNECT_URI = "/api/v1/websocket/disconnectSession";
    private final String CONTENT_TYPE_HEADER_VALUE = "application/json;charset=utf-8";
    private final String DB_API_REGISTER = "1";
    private final String DB_EXEC_API_CODE = "S00";
    private final String DB_QUOTE_API_CODE = "S01";
    private final String DB_STOCK_PREFIX = "J ";
    private final AtomicInteger retryCount = new AtomicInteger(0);
    private final ObjectMapper objectMapper = new ObjectMapper();

    private final int groupId;
    private final List<String> symbols;
    private final DbAuthenticationManager dbAuthenticationManager;
    private final ApplicationEventPublisher eventPublisher;

    private volatile boolean running = true;
    private final CountDownLatch shutdownLatch = new CountDownLatch(1);

    private WebSocketSession execSession;
    private WebSocketSession quoteSession;

    @Override
    public void run() {
        Thread.currentThread().setName("WebSocket-Group-" + groupId);
        log.info("Starting WebSocket client for group {} with {} symbols", groupId, symbols.size());
        try {
            initializeWebSocketConnections();
            log.info("WebSocket connection success");

            while (running) {
                try {
                    if (shutdownLatch.await(10, TimeUnit.SECONDS)) {
                        break;
                    }
                    if (!isConnected() && running) {
                        log.warn("WebSocket Group-{} disconnected, attempting reconnect...", groupId);
                        initializeWebSocketConnections();
                    }
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    break;
                }
            }
        } catch (Exception e) {
            log.error("WebSocket connection failed", e);
            throw new RuntimeException("WebSocket connection failed", e);
        } finally {
            cleanup();
            log.info("WebSocket Group-{} client stopped", groupId);
        }
    }

    public void shutdown() {
        log.info("Shutdown requested for WebSocket Group-{}", groupId);
        running = false;
        shutdownLatch.countDown();
    }

    public void cleanup() {
        disconnectAllWebSocketSessions();
    }

    private boolean isConnected() {
        return (quoteSession != null && quoteSession.isOpen()) &&
                (execSession != null && execSession.isOpen());
    }

    private void initializeWebSocketConnections() throws Exception {
        long delay = Math.min(1000 * (long) Math.pow(2, retryCount.get()), 120000);

        try {
            Thread.sleep(delay);
            disconnectAllWebSocketSessions();
            connectWebSocketAndSubscribeSymbol();
            retryCount.set(0);
        } catch (Exception e) {
            retryCount.incrementAndGet();
            initializeWebSocketConnections();
        }
    }

    private void disconnectAllWebSocketSessions() {
        WebClient client = WebClient.builder()
                .baseUrl(DB_WS_DISCONNECT_URL)
                .build();

        client.post()
                .uri(DB_WS_DISCONNECT_URI)
                .header("Content-Type", CONTENT_TYPE_HEADER_VALUE)
                .header("Authorization", "Bearer " + dbAuthenticationManager.getDbAccessToken(groupId))
                .bodyValue("")
                .retrieve()
                .toBodilessEntity()
                .block();
    }

    private void connectWebSocketAndSubscribeSymbol() throws Exception {
        connectQuoteWebSocketAndSubscribeSymbol();
        connectExecWebSocketAndSubscribeSymbol();
    }

    private void connectQuoteWebSocketAndSubscribeSymbol() throws Exception {
        connectQuoteWebSocket();
        quoteSessionSubscribeSymbol();
    }

    private void connectExecWebSocketAndSubscribeSymbol() throws Exception {
        connectExecWebSocket();
        execSessionSubscribeSymbol();
    }

    private void connectQuoteWebSocket() throws Exception {
        WebSocketConnectionManager quoteManager = new WebSocketConnectionManager(
                new StandardWebSocketClient(),
                new QuoteWebSocketHandler(),
                DB_WS_URL + DB_WS_URI
        );

        HttpHeaders headers = new HttpHeaders();
        headers.add("Authorization", "Bearer " + dbAuthenticationManager.getDbAccessToken(groupId));
        quoteManager.setHeaders(headers);

        quoteManager.start();

        CompletableFuture<WebSocketSession> future = CompletableFuture.supplyAsync(() -> {
            int attempts = 0;
            while (quoteSession == null && attempts < 50) {
                try {
                    Thread.sleep(100);
                    ++attempts;
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    break;
                }
            }
            return quoteSession;
        });

        quoteSession = future.get(5, TimeUnit.SECONDS);
        log.info("Quote WebSocket Session connected: {}", quoteSession.getId());

    }

    private void connectExecWebSocket() throws Exception {
        WebSocketConnectionManager quoteManager = new WebSocketConnectionManager(
                new StandardWebSocketClient(),
                new ExecWebSocketHandler(),
                DB_WS_URL + DB_WS_URI
        );

        HttpHeaders headers = new HttpHeaders();
        headers.add("Authorization", "Bearer " + dbAuthenticationManager.getDbAccessToken(groupId));
        quoteManager.setHeaders(headers);

        quoteManager.start();

        CompletableFuture<WebSocketSession> future = CompletableFuture.supplyAsync(() -> {
            int attempts = 0;
            while (execSession == null && attempts < 50) {
                try {
                    Thread.sleep(100);
                    ++attempts;
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    break;
                }
            }
            return execSession;
        });

        execSession = future.get(5, TimeUnit.SECONDS);
        log.info("Exec WebSocket Session connected: {}", execSession.getId());

    }

    private class QuoteWebSocketHandler extends TextWebSocketHandler {

        @Override
        public void afterConnectionEstablished(WebSocketSession session) throws Exception {
            quoteSession = session;
            log.info("Quote WebSocket connection success: {}", session.getId());
        }

        @Override
        protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
            String payload = message.getPayload();
            log.debug("Quote Message received: {}", payload);

            try {
                processQuoteMessage(payload);
            } catch (Exception e) {
                log.error("Quote Message process error: {}", payload, e);
            }
        }

        @Override
        public void handleTransportError(WebSocketSession session, Throwable exception) throws Exception {
            log.error("Quote WebSocket connection error", exception);
            reconnectQuoteSession();
        }

        @Override
        public void afterConnectionClosed(WebSocketSession session, CloseStatus closeStatus) throws Exception {
            log.warn("Quote WebSocket disconnected: {}", closeStatus);
            quoteSession = null;
            reconnectQuoteSession();
        }

    }

    private class ExecWebSocketHandler extends TextWebSocketHandler {

        @Override
        public void afterConnectionEstablished(WebSocketSession session) throws Exception {
            execSession = session;
            log.info("Exec WebSocket connection success: {}", session.getId());
        }

        @Override
        protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
            String payload = message.getPayload();
            log.debug("Exec Message received: {}", payload);

            try {
                processExecMessage(payload);
            } catch (Exception e) {
                log.error("Exec Message process error: {}", payload, e);
            }
        }

        @Override
        public void handleTransportError(WebSocketSession session, Throwable exception) throws Exception {
            log.error("Exec WebSocket connection error", exception);
            reconnectExecSession();
        }

        @Override
        public void afterConnectionClosed(WebSocketSession session, CloseStatus closeStatus) throws Exception {
            log.warn("Exec WebSocket disconnected: {}", closeStatus);
            execSession = null;
            reconnectExecSession();
        }

    }

    private void processQuoteMessage(String message) {
        try {
            DbWebSocketQuoteResponse response = objectMapper.readValue(message, DbWebSocketQuoteResponse.class);

            String stockCode = response.getBody().getStockCode();
            if (stockCode == null || stockCode.isBlank()) {
                return;
            }
            QuoteInfo quoteInfo = parseQuoteMessage(response);

            eventPublisher.publishEvent(new QuoteEvent(stockCode, quoteInfo));
            log.debug("Quote Event published for symbol: {}", stockCode);
        } catch (Exception e) {
            log.error("Failed to process Quote message: {}", message, e);
        }
    }

    private void processExecMessage(String message) {
        try {
            DbWebSocketExecResponse response = objectMapper.readValue(message, DbWebSocketExecResponse.class);

            String stockCode = response.getBody().getStockCode();
            if (stockCode == null || stockCode.isBlank()) {
                return;
            }
            ExecInfo execInfo = parseExecMessage(response);

            eventPublisher.publishEvent(new ExecEvent(stockCode, execInfo));
            log.debug("Exec Event published for symbol: {}", stockCode);
        } catch (Exception e) {
            log.error("Failed to process Exec message: {}", message, e);
        }
    }

    private void quoteSessionSubscribeSymbol() {
        if (quoteSession == null || !quoteSession.isOpen()) {
            log.error("Quote Session not open");
            return;
        }

        symbols.forEach(symbol -> {
            try {
                Map<String, String> header = Map.of(
                        "token", dbAuthenticationManager.getDbAccessToken(groupId),
                        "tr_type", DB_API_REGISTER
                );

                Map<String, String> body = Map.of(
                        "tr_cd", DB_QUOTE_API_CODE,
                        "tr_key", DB_STOCK_PREFIX + symbol
                );

                Map<String, Object> subscribeMessage = Map.of(
                        "header", header,
                        "body", body
                );

                String message = objectMapper.writeValueAsString(subscribeMessage);
                quoteSession.sendMessage(new TextMessage(message));

                log.info("Quote Subscription succeeded for symbol: {}", symbol);
            } catch (Exception e) {
                log.error("Quote Subscription failed for symbol: {}", symbol, e);
            }
        });
    }

    private void execSessionSubscribeSymbol() {
        if (execSession == null || !execSession.isOpen()) {
            log.error("Exec Session not open");
            return;
        }

        symbols.forEach(symbol -> {
            try {
                Map<String, String> header = Map.of(
                        "token", dbAuthenticationManager.getDbAccessToken(groupId),
                        "tr_type", DB_API_REGISTER
                );

                Map<String, String> body = Map.of(
                        "tr_cd", DB_EXEC_API_CODE,
                        "tr_key", DB_STOCK_PREFIX + symbol
                );

                Map<String, Object> subscribeMessage = Map.of(
                        "header", header,
                        "body", body
                );

                String message = objectMapper.writeValueAsString(subscribeMessage);
                execSession.sendMessage(new TextMessage(message));

                log.info("Exec Subscription succeeded for symbol: {}", symbol);
            } catch (Exception e) {
                log.error("Exec Subscription failed for symbol: {}", symbol, e);
            }
        });
    }

    private void reconnectQuoteSession() {
        CompletableFuture.runAsync(() -> {
            try {
                Thread.sleep(1000);
                connectQuoteWebSocketAndSubscribeSymbol();
            } catch (Exception e) {
                log.error("Quote WebSocket reconnection failed", e);
            }
        });
    }

    private void reconnectExecSession() {
        CompletableFuture.runAsync(() -> {
            try {
                Thread.sleep(1000);
                connectExecWebSocketAndSubscribeSymbol();
            } catch (Exception e) {
                log.error("Exec WebSocket reconnection failed", e);
            }
        });
    }

}
