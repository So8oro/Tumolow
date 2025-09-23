package com.tumolow.dto.chat;

import lombok.Builder;
import lombok.Value;

/**
 * POST /api/chat 를 위한 응답 바디입니다.
 */
@Value
@Builder
public class ChatResponse {
    String message;
}


