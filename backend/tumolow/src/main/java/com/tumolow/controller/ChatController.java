package com.tumolow.controller;

import com.tumolow.dto.chat.ChatRequest;
import com.tumolow.dto.chat.ChatResponse;
import com.tumolow.service.ChatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 챗봇 대화 엔드포인트 컨트롤러.
 * 클라이언트의 메시지를 입력받아 외부 API 응답을 반환
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Slf4j
public class ChatController {

    private final ChatService chatService;

    /**
     * POST /api/chat
     * 요청 바디의 message를 받아 챗봇 응답을 반환
     */
    @PostMapping("/chat")
    public ResponseEntity<ChatResponse> chat(@Valid @RequestBody ChatRequest request) {
        log.info("Chat 요청 수신: {}", request.getMessage());
        try {
            ChatResponse response = chatService.getChatResponse(request.getMessage());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("챗봇 응답 생성 실패: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
    }
}


