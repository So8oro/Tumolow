package com.tumolow.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ExecInfo {
    private String stockCode;   // 종목 코드
    private Long price;         // 현재가
    private Long high;          // 고가
    private Long low;           // 저가
    private Long open;          // 시가
    private Long standard;      // 기준가(전일 종가)
    private Long change;        // 전일대비
    private Double changeRate;  // 전일대비율
    private Long volume;        // 당일 누적 거래량
    private Long amount;        // 당일 누적 거래대금
    private Long baseTime;      // 기준시각
}
