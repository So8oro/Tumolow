package com.tumolow.service;

import com.tumolow.dto.ExecEvent;
import com.tumolow.dto.QuoteEvent;
import com.tumolow.enums.StockDataType;
import org.springframework.context.event.EventListener;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;

public interface StockSSEService {
    SseEmitter subscribe(Long userId, String stockCode, StockDataType type);

    void handleExecEvent(ExecEvent execEvent);

    void handleQuoteEvent(QuoteEvent quoteEvent);

    void sendSseEmitterData(SseEmitter sseEmitter, Object data) throws IOException;

    String generateTopic(String stockCode, StockDataType type);

    String generateEmitterId(String topic, Long userId);
}