package com.tumolow.infrastructure;

import static com.tumolow.infrastructure.constants.DbApiClientTestConstants.TEST_DB_EXEC_DATA;
import static com.tumolow.infrastructure.constants.DbApiClientTestConstants.TEST_DB_QUOTE_DATA;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tumolow.dto.ExecEvent;
import com.tumolow.dto.QuoteEvent;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.test.context.TestPropertySource;

@SpringBootTest
@TestPropertySource(properties = {
        "spring.main.allow-bean-definition-overriding=true"
})
class DbWebSocketClientTest {

    @MockBean
    private DbAuthenticationManager dbAuthenticationManager;

    @MockBean
    private ApplicationEventPublisher eventPublisher;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    @DisplayName("호가 메시지 처리 시 QuoteEvent가 발행되어야 한다")
    void should_publish_quote_event_when_processing_quote_message() throws Exception {
        // Given
        DbWebSocketClient client = new DbWebSocketClient(
                dbAuthenticationManager,
                eventPublisher
        );

        String quoteMessage = TEST_DB_QUOTE_DATA;

        // When
        java.lang.reflect.Method method = DbWebSocketClient.class
                .getDeclaredMethod("processQuoteMessage", String.class);
        method.setAccessible(true);
        method.invoke(client, quoteMessage);

        // Then
        verify(eventPublisher, times(1)).publishEvent(any(QuoteEvent.class));
    }

    @Test
    @DisplayName("체결 메시지 처리 시 ExecEvent가 발행되어야 한다")
    void should_publish_exec_event_when_processing_exec_message() throws Exception {
        // Given
        DbWebSocketClient client = new DbWebSocketClient(
                dbAuthenticationManager,
                eventPublisher
        );

        String execMessage = TEST_DB_EXEC_DATA;

        // When
        java.lang.reflect.Method method = DbWebSocketClient.class
                .getDeclaredMethod("processExecMessage", String.class);
        method.setAccessible(true);
        method.invoke(client, execMessage);

        // Then
        verify(eventPublisher, times(1)).publishEvent(any(ExecEvent.class));
    }
}
