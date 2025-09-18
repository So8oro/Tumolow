package com.tumolow.repository;

import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.Map;
import java.util.Optional;

public interface EmitterRepository {

    void addSseEmitter(String topic, String emitterId, SseEmitter emitter);

    Optional<SseEmitter> findByTopicAndEmitterId(String topic, String emitterId);

    Map<String, SseEmitter> findAllByTopic(String topic);

    Optional<SseEmitter> deleteByTopicAndEmitterId(String topic, String emitterId);


}

