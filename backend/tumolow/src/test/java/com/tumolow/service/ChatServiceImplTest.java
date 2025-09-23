package com.tumolow.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.BDDMockito.given;

import com.tumolow.dto.chat.ChatResponse;
import com.tumolow.infrastructure.GmsChatClient;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

/**
 * ChatServiceImpl 단위 테스트.
 * - GmsChatClient 모킹을 통한 정상/엣지 케이스 확인
 */
class ChatServiceImplTest {

    @Mock
    private GmsChatClient gmsChatClient;

    @InjectMocks
    private ChatServiceImpl chatService;

    ChatServiceImplTest() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    @DisplayName("정상 응답을 반환한다")
    void getChatResponse_shouldReturnMessage() {
        given(gmsChatClient.requestCompletion(anyString())).willReturn("안녕하세요");

        ChatResponse response = chatService.getChatResponse("hi");

        assertThat(response).isNotNull();
        assertThat(response.getMessage()).isEqualTo("안녕하세요");
    }

    @Test
    @DisplayName("빈 응답도 허용한다")
    void getChatResponse_shouldAllowEmptyMessage() {
        given(gmsChatClient.requestCompletion(anyString())).willReturn("");

        ChatResponse response = chatService.getChatResponse("hi");

        assertThat(response).isNotNull();
        assertThat(response.getMessage()).isEmpty();
    }
}


