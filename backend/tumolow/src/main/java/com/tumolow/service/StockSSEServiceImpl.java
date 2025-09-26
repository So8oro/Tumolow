package com.tumolow.service;

import com.tumolow.dto.ExecEvent;
import com.tumolow.dto.QuoteEvent;
import com.tumolow.dto.TradeEvent;
import com.tumolow.enums.StockDataType;
import com.tumolow.repository.EmitterRepositoryImpl;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executor;
import java.util.concurrent.Executors;

@Slf4j
@Service
public class StockSSEServiceImpl implements StockSSEService {

    private final static Long TIMEOUT = 3600L * 1000 * 24; // 24 시간
    private final Executor sseExecutor = Executors.newCachedThreadPool();

    private final EmitterRepositoryImpl emitterRepository;

    @Autowired
    StockSSEServiceImpl(EmitterRepositoryImpl emitterRepository) {
        this.emitterRepository = emitterRepository;
    }

    @Override
    public SseEmitter subscribeStockInfo(String sessionId, String stockCode, StockDataType type) {
        String topic = generateTopic(stockCode, type);
        String emitterId = generateEmitterId(topic, sessionId);

        SseEmitter sseEmitter = new SseEmitter(TIMEOUT);
        sseEmitter.onCompletion(() -> emitterRepository.deleteByTopicAndEmitterId(topic, emitterId));
        sseEmitter.onTimeout(() -> emitterRepository.deleteByTopicAndEmitterId(topic, emitterId));

        if (emitterRepository.findByTopicAndEmitterId(topic, emitterId).isPresent()) {
            emitterRepository.deleteByTopicAndEmitterId(topic, emitterId);
        }

        emitterRepository.addSseEmitter(topic, emitterId, sseEmitter);

        try {
            sendSseEmitterData(sseEmitter, "Connected: " + emitterId);
        } catch (IOException e) {
            emitterRepository.deleteByTopicAndEmitterId(topic, emitterId);
        }

        return sseEmitter;
    }

    @Override
    public SseEmitter subscribeTrade(Long userId) {
        String topic = "trade";
        String emitterId = generateEmitterId(topic, String.valueOf(userId));

        SseEmitter sseEmitter = new SseEmitter(TIMEOUT);
        sseEmitter.onCompletion(() -> emitterRepository.deleteByTopicAndEmitterId(topic, emitterId));
        sseEmitter.onTimeout(() -> emitterRepository.deleteByTopicAndEmitterId(topic, emitterId));

        if (emitterRepository.findByTopicAndEmitterId(topic, emitterId).isPresent()) {
            emitterRepository.deleteByTopicAndEmitterId(topic, emitterId);
        }

        emitterRepository.addSseEmitter(topic, emitterId, sseEmitter);

        try {
            sendSseEmitterData(sseEmitter, "Connected: " + emitterId);
        } catch (IOException e) {
            emitterRepository.deleteByTopicAndEmitterId(topic, emitterId);
        }

        return sseEmitter;
    }

    @Override
    @EventListener
    public void handleExecEvent(ExecEvent execEvent) {
        String topic = generateTopic(execEvent.getStockCode(), StockDataType.EXECUTIONS);
        Map<String, SseEmitter> allByTopic = emitterRepository.findAllByTopic(topic);

        allByTopic.forEach((emitterId, sseEmitter) -> {
            CompletableFuture.runAsync(() -> {
                try {
                    sseEmitter.send(execEvent.getExecInfo());
                } catch (IOException e) {
                    emitterRepository.deleteByTopicAndEmitterId(topic, emitterId);
                }
            }, sseExecutor);
        });
    }

    @Override
    @EventListener
    public void handleQuoteEvent(QuoteEvent quoteEvent) {
        String topic = generateTopic(quoteEvent.getStockCode(), StockDataType.QUOTES);
        Map<String, SseEmitter> allByTopic = emitterRepository.findAllByTopic(topic);

        allByTopic.forEach((emitterId, sseEmitter) -> {
            CompletableFuture.runAsync(() -> {
                try {
                    sseEmitter.send(quoteEvent.getQuoteInfo());
                } catch (IOException e) {
                    emitterRepository.deleteByTopicAndEmitterId(topic, emitterId);
                }
            }, sseExecutor);
        });
    }

    @Override
    @EventListener
    public void handleTradeEvent(TradeEvent tradeEvent) {
        Long userId = tradeEvent.getOrderDto().getUserId();
        String topic = "trade";
        String emitterId = generateEmitterId(topic, String.valueOf(userId));

        Optional<SseEmitter> byTopicAndEmitterId = emitterRepository.findByTopicAndEmitterId(topic, emitterId);
        if (byTopicAndEmitterId.isEmpty()) {
            log.error("topic이 없거나 emitterId가 없습니다.");
            return;
        }

        SseEmitter sseEmitter = byTopicAndEmitterId.get();
        try {
            sendSseEmitterData(sseEmitter, tradeEvent);
        } catch (IOException e) {
            emitterRepository.deleteByTopicAndEmitterId(topic, emitterId);
            log.error("체결 통보가 정상적으로 전송되지 않았습니다. userID:{}, {}", userId, e.getMessage());
        }
    }

    @Override
    public void sendSseEmitterData(SseEmitter sseEmitter, Object data) throws IOException {
        sseEmitter.send(data);
    }

    @Override
    public String generateTopic(String stockCode, StockDataType type) {
        return stockCode + ":" + type.toString();
    }

    @Override
    public String generateEmitterId(String topic, String clientId) {
        return topic + ":" + clientId;
    }

}
