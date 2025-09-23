package com.tumolow.dto;

import java.util.Map;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class QuoteInfo {
    private String stockCode;               // 종목 코드
    private Long baseTime;                  // 기준시각

    @JsonProperty("Ask")
    private Map<String, QuoteItem> ask;     // 매도 호가

    @JsonProperty("Buy")
    private Map<String, QuoteItem> buy;     // 매수 호가
}
