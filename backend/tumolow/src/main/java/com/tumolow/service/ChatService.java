package com.tumolow.service;

import com.tumolow.dto.chat.ChatResponse;

/**
 * 챗봇 서비스 인터페이스.
 * 외부 API 호출을 통해 생성된 답변 메시지를 반환
 */
public interface ChatService {

    /**
     * @param message 사용자 입력 메시지
     * @return 챗봇 응답 DTO
     */
    ChatResponse getChatResponse(String message);
}


