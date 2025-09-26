package com.tumolow.service;

import com.tumolow.dto.ExecEvent;
import com.tumolow.dto.QuoteEvent;
import com.tumolow.dto.TradeEvent;
import com.tumolow.enums.StockDataType;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;

public interface StockSSEService {
    SseEmitter subscribeStockInfo(String sessionId, String stockCode, StockDataType type);

    SseEmitter subscribeTrade(Long userId);

    void handleExecEvent(ExecEvent execEvent);

    void handleQuoteEvent(QuoteEvent quoteEvent);

    void handleTradeEvent(TradeEvent tradeEvent);

    void sendSseEmitterData(SseEmitter sseEmitter, Object data) throws IOException;

    String generateTopic(String stockCode, StockDataType type);

    String generateEmitterId(String topic, String clientId);
}