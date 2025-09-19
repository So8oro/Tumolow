package com.tumolow.dto;

import lombok.Builder;
import lombok.Value;

@Value
@Builder(toBuilder = true)
public class StockInfo {
    String stockCode;   // 종목 코드
    Long price;         // 현재가
    Long high;          // 고가
    Long low;           // 저가
    Long open;          // 시가
    Long standard;      // 기준가(전일 종가)
    Long change;        // 전일대비
    Double changeRate;  // 전일대비율
    Long volume;        // 당일 누적 거래량
    Long amount;        // 당일 누적 거래대금
    Long baseTime;      // 기준시각
}
