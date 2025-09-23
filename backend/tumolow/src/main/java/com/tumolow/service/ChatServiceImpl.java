package com.tumolow.service;

import com.tumolow.dto.chat.ChatResponse;
import com.tumolow.infrastructure.GmsChatClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * 챗봇 서비스 구현
 * 외부 GMS 클라이언트를 호출하여 응답 메시지를 생성
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ChatServiceImpl implements ChatService {

    private final GmsChatClient gmsChatClient;

    @Override
    public ChatResponse getChatResponse(String message) {
        String content = gmsChatClient.requestCompletion(message);
        return ChatResponse.builder()
                .message(content)
                .build();
    }
}


