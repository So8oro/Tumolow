package com.tumolow.infrastructure;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.when;

import com.tumolow.dto.external.GmsChatCompletionResponse;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClient.RequestBodySpec;
import org.springframework.web.reactive.function.client.WebClient.RequestBodyUriSpec;
import org.springframework.web.reactive.function.client.WebClient.RequestHeadersSpec;
import org.springframework.web.reactive.function.client.WebClient.ResponseSpec;
import reactor.core.publisher.Mono;

/**
 * GmsChatClient 단위 테스트(WebClient 체인 모킹).
 */
class GmsChatClientTest {

    @Mock private WebClient webClient;
    @Mock private RequestBodyUriSpec requestBodyUriSpec;
    @Mock private RequestBodySpec requestBodySpec;
    @Mock private RequestHeadersSpec<?> requestHeadersSpec;
    @Mock private ResponseSpec responseSpec;

    @InjectMocks private GmsChatClient gmsChatClient;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        ReflectionTestUtils.setField(gmsChatClient, "apiKey", "dummy-key");
        ReflectionTestUtils.setField(gmsChatClient, "gptUrl", "https://example.com/chat");

        given(webClient.post()).willReturn(requestBodyUriSpec);
        given(requestBodyUriSpec.uri(anyString())).willReturn(requestBodySpec);
        given(requestBodySpec.header(anyString(), anyString())).willReturn(requestBodySpec);
        when(requestBodySpec.bodyValue(any())).thenAnswer(inv -> requestBodySpec);
        when(requestBodySpec.retrieve()).thenReturn(responseSpec);
    }

    @Test
    @DisplayName("정상 응답 content 추출")
    void requestCompletion_shouldExtractContent() {
        GmsChatCompletionResponse.GmsMessage msg = new GmsChatCompletionResponse.GmsMessage();
        ReflectionTestUtils.setField(msg, "role", "assistant");
        ReflectionTestUtils.setField(msg, "content", "반가워요");
        GmsChatCompletionResponse.Choice choice = new GmsChatCompletionResponse.Choice();
        ReflectionTestUtils.setField(choice, "message", msg);
        GmsChatCompletionResponse resp = new GmsChatCompletionResponse();
        ReflectionTestUtils.setField(resp, "choices", List.of(choice));

        given(responseSpec.bodyToMono(GmsChatCompletionResponse.class)).willReturn(Mono.just(resp));

        String result = gmsChatClient.requestCompletion("hi");
        assertThat(result).isEqualTo("반가워요");
    }

    @Test
    @DisplayName("choices 비어있을 때 빈 문자열 반환")
    void requestCompletion_emptyChoices_returnsEmpty() {
        GmsChatCompletionResponse resp = new GmsChatCompletionResponse();
        ReflectionTestUtils.setField(resp, "choices", List.of());
        given(responseSpec.bodyToMono(GmsChatCompletionResponse.class)).willReturn(Mono.just(resp));

        String result = gmsChatClient.requestCompletion("hi");
        assertThat(result).isEmpty();
    }
}


