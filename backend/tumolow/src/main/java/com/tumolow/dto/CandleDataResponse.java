package com.tumolow.dto;

import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class CandleDataResponse {
    Long baseTime;    // Unix timestamp (milliseconds)
    String stockCode; // 종목 코드
    Long volume;      // 거래량
    Long low;         // 최저가
    Long open;        // 시가
    Long close;       // 종가
    Long high;        // 최고가
}