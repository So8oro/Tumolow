package com.tumolow.infrastructure;

import com.tumolow.dto.external.GmsChatCompletionResponse;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

/**
 * GMS Chat Completions API 호출 클라이언트.
 * <p>
 * 사용자 메시지를 받아 외부 GPT API로 전달하고, 응답의 본문 텍스트를 반환합니다.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class GmsChatClient {

    @Value("${gms.api-key}")
    private String apiKey;

    @Value("${gms.gpt-url}")
    private String gptUrl;

    private static final String CONTENT_TYPE = "application/json";
    private final WebClient webClient;

    /**
     * 외부 GPT API에 채팅 완성 요청을 보내고, 첫 번째 선택지의 메시지 내용을 반환합니다.
     *
     * @param userMessage 사용자 입력 메시지
     * @return GPT가 생성한 응답 텍스트(없을 경우 빈 문자열)
     */
    public String requestCompletion(String userMessage) {
        Map<String, Object> body = new HashMap<>();
        body.put("model", "gpt-5-nano");
        body.put("messages", List.of(
                Map.of("role", "developer", "content", "당신은 모의투자대회에 참가 중인 사용자를 위한 챗봇입니다. 가벼운 챗봇이므로 사용자의 질문에 대해서만 간결하게 답하세요! 응답시간도 Instant로 고정하고 빠르게 답하세요. 사용자는 천만원의 시작 자본을 가지고, 제공되는 국내 주식들들을 실제 실시간 호가 기반으로 모의 매매하여 수익률을 극대화하는 것이 목표입니다. 사용자의 질문에 대해 적절한 답변을 해주세요. 할루시네이션 없이 답변해주세요. 모의 투자와 관련 없는 질문에는 투자도우미여서 관련 질문 부탁한다고 하세요. 무슨 모델이냐는 질문에는 저는 투자도우미 챗봇입니다. 모의 투자와 관련해 궁금하신 점이 있으면 질문해주세요! 라고만 하세요. 항상 사용자를 존중하세요."),
                Map.of("role", "user", "content", userMessage)
        ));

        GmsChatCompletionResponse response = webClient.post()
                .uri(gptUrl)
                .header("Content-Type", CONTENT_TYPE)
                .header("Authorization", "Bearer " + apiKey)
                .bodyValue(body)
                .retrieve()
                .bodyToMono(GmsChatCompletionResponse.class)
                .block();

        if (response == null || response.getChoices() == null || response.getChoices().isEmpty()
                || response.getChoices().get(0).getMessage() == null) {
            log.warn("GMS 응답에 message가 없습니다.");
            return "";
        }

        return response.getChoices().get(0).getMessage().getContent();
    }
}


