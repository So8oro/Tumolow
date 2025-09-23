package com.tumolow.dto.external;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;
import lombok.Data;

/**
 * 외부 GMS Chat Completions API 응답 DTO.
 * 필요한 필드(choices[0].message.content)만 매핑하여 사용
 */
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class GmsChatCompletionResponse {
    private List<Choice> choices;

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Choice {
        private GmsMessage message;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class GmsMessage {
        private String role;
        private String content;
    }
}


