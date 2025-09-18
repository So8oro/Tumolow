package com.tumolow.repository;

import com.tumolow.enums.StockDataType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

@SpringBootTest
@ActiveProfiles("test")
public class EmitterRepositoryTest {

    @InjectMocks
    private EmitterRepositoryImpl emitterRepositoryImpl;

    private SseEmitter mockEmitter;
    private String topic;
    private String emitterId;

    @BeforeEach
    void setUp() {
        topic = "123456:"+ StockDataType.EXECUTIONS;
        emitterId = topic + ":user123";
        emitterRepositoryImpl = new EmitterRepositoryImpl();
        mockEmitter = mock(SseEmitter.class);
    }

    @Test
    @DisplayName("새로운 SSE 연결을 추가하면 emitter가 저장소에 저장된다.")
    void shouldStoreEmitterWhenConnectionAdded() {
        // Given & When
        emitterRepositoryImpl.addSseEmitter(topic, emitterId, mockEmitter);

        // Then
        Optional<SseEmitter> result = emitterRepositoryImpl.findByTopicAndEmitterId(topic, emitterId);
        assertThat(result).isPresent();
        assertThat(result.get()).isEqualTo(mockEmitter);
    }

    @Test
    @DisplayName("동일한 topic과 emitterId로 연결을 반복 추가하면 마지막 emitter로 덮어씌워진다.")
    void shouldOverwriteEmitterWhenConnectionAddedAgain() {
        // Given
        SseEmitter anotherMockEmitter = mock(SseEmitter.class);

        // When
        emitterRepositoryImpl.addSseEmitter(topic, emitterId, mockEmitter);
        emitterRepositoryImpl.addSseEmitter(topic, emitterId, anotherMockEmitter);

        // Then
        Optional<SseEmitter> result = emitterRepositoryImpl.findByTopicAndEmitterId(topic, emitterId);
        assertThat(result).isPresent();
        assertThat(result.get()).isEqualTo(anotherMockEmitter);
    }

    @Test
    @DisplayName("존재하지 않는 topic과 emitterId로 조회하면 빈 Optional을 반환한다.")
    void shouldReturnEmptyOptionalWhenNotFound() {
        // Given & When
        Optional<SseEmitter> result = emitterRepositoryImpl.findByTopicAndEmitterId("NON_EXISTENT", "NON_EXISTENT_ID");

        // Then
        assertThat(result).isEmpty();
    }

    @Test
    @DisplayName("존재하는 topic이지만 존재하지 않는 emitterId로 조회하면 빈 Optional을 반환한다.")
    void shouldReturnEmptyOptionalWhenTopicExistsButEmitterIdNotFound() {
        // Given
        emitterRepositoryImpl.addSseEmitter(topic, emitterId, mockEmitter);

        // When
        Optional<SseEmitter> result = emitterRepositoryImpl.findByTopicAndEmitterId(topic, "NON_EXISTENT_ID");

        // Then
        assertThat(result).isEmpty();
    }

    @Test
    @DisplayName("emitter를 삭제하면 저장소에서 제거되고 삭제된 emitter를 반환한다.")
    void shouldRemoveAndReturnEmitterWhenDeleted() {
        // Given
        emitterRepositoryImpl.addSseEmitter(topic, emitterId, mockEmitter);

        // When
        Optional<SseEmitter> deletedEmitter = emitterRepositoryImpl.deleteByTopicAndEmitterId(topic, emitterId);

        // Then
        assertThat(deletedEmitter).isPresent();
        assertThat(deletedEmitter.get()).isEqualTo(mockEmitter);

        // 삭제 후 조회하면 없어야 함
        Optional<SseEmitter> result = emitterRepositoryImpl.findByTopicAndEmitterId(topic, emitterId);
        assertThat(result).isEmpty();
    }

    @Test
    @DisplayName("존재하지 않는 emitter를 삭제하려고 하면 빈 Optional을 반환한다.")
    void shouldReturnEmptyOptionalWhenDeletingNonExistentEmitter() {
        // Given & When
        Optional<SseEmitter> result = emitterRepositoryImpl.deleteByTopicAndEmitterId("NON_EXISTENT", "NON_EXISTENT_ID");

        // Then
        assertThat(result).isEmpty();
    }

    @Test
    @DisplayName("다른 topic에 같은 emitterId가 있어도 독립적으로 관리된다.")
    void shouldManageEmittersIndependentlyByTopic() {
        // Given
        String anotherTopic = "999999:" + StockDataType.QUOTES;
        SseEmitter anotherMockEmitter = mock(SseEmitter.class);

        // When
        emitterRepositoryImpl.addSseEmitter(topic, emitterId, mockEmitter);
        emitterRepositoryImpl.addSseEmitter(anotherTopic, emitterId, anotherMockEmitter);

        // Then
        Optional<SseEmitter> result1 = emitterRepositoryImpl.findByTopicAndEmitterId(topic, emitterId);
        Optional<SseEmitter> result2 = emitterRepositoryImpl.findByTopicAndEmitterId(anotherTopic, emitterId);

        assertThat(result1).isPresent();
        assertThat(result1.get()).isEqualTo(mockEmitter);
        assertThat(result2).isPresent();
        assertThat(result2.get()).isEqualTo(anotherMockEmitter);
    }
}