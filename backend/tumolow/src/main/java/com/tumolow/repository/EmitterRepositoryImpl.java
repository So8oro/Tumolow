package com.tumolow.repository;

import org.springframework.stereotype.Repository;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyEmitter;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.Collections;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Repository
public class EmitterRepositoryImpl implements EmitterRepository {

    private final ConcurrentHashMap<String, ConcurrentHashMap<String, SseEmitter>> topicSubscriberMap = new ConcurrentHashMap<>();

    @Override
    public void addSseEmitter(String topic, String emitterId, SseEmitter emitter) {
        topicSubscriberMap.computeIfAbsent(topic, k -> new ConcurrentHashMap<>())
                .put(emitterId, emitter);
    }

    @Override
    public Optional<SseEmitter> findByTopicAndEmitterId(String topic, String emitterId) {
        Map<String, SseEmitter> sseEmitterMap = topicSubscriberMap.get(topic);
        if (sseEmitterMap == null) {
            return Optional.empty();
        }

        return Optional.ofNullable(sseEmitterMap.get(emitterId));
    }

    @Override
    public Map<String, SseEmitter> findAllByTopic(String topic) {
        Map<String, SseEmitter> sseEmitterMap = topicSubscriberMap.get(topic);
        if (sseEmitterMap == null) {
            return Collections.emptyMap();
        }
        return Collections.unmodifiableMap(sseEmitterMap);
    }

    @Override
    public Optional<SseEmitter> deleteByTopicAndEmitterId(String topic, String emitterId) {
        Map<String, SseEmitter> sseEmitterMap = topicSubscriberMap.get(topic);
        if (sseEmitterMap == null) {
            return Optional.empty();
        }
        Optional<SseEmitter> remove = Optional.ofNullable(sseEmitterMap.remove(emitterId));
        remove.ifPresent(ResponseBodyEmitter::complete);
        return remove;
    }

}
