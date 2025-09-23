package com.tumolow.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tumolow.dto.chat.ChatRequest;
import com.tumolow.dto.chat.ChatResponse;
import com.tumolow.service.ChatService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.doThrow;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * ChatController 단위 테스트.
 * - 성공/검증 실패/예외 케이스 검증
 */
@WebMvcTest(
        value = ChatController.class,
        excludeAutoConfiguration = {
                org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration.class
        })
class ChatControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private ChatService chatService;

    @Test
    @DisplayName("정상 요청 시 200과 메시지 반환")
    void chat_success_shouldReturn200WithMessage() throws Exception {
        ChatResponse response = ChatResponse.builder().message("봇 응답").build();
        given(chatService.getChatResponse(anyString())).willReturn(response);

        ChatRequest request = new ChatRequest("안녕?");
        mockMvc.perform(post("/api/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(content().json(objectMapper.writeValueAsString(response)));
    }

    @Test
    @DisplayName("빈 메시지로 요청 시 400 반환")
    void chat_validationFail_shouldReturn400() throws Exception {
        ChatRequest request = new ChatRequest("");
        mockMvc.perform(post("/api/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andDo(print())
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("서비스 예외 발생 시 500 반환")
    void chat_serviceThrows_shouldReturn500() throws Exception {
        doThrow(new RuntimeException("외부 API 오류")).when(chatService).getChatResponse(anyString());

        ChatRequest request = new ChatRequest("질문");
        mockMvc.perform(post("/api/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andDo(print())
                .andExpect(status().isInternalServerError());
    }
}


