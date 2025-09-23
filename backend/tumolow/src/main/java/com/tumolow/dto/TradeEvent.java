package com.tumolow.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.tumolow.enums.PriceType;
import java.time.OffsetDateTime;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class TradeEvent {
    @JsonIgnore
    private OrderDto orderDto;     // 체결된 주문 정보
    private Long execPrice;        // 체결 가격
    private PriceType priceType;   // 체결 유형 (LIMIT/MARKET)
    private Long execId;           // 체결 ID
    private Long orderId;          // 주문 ID
    private String stockCode;      // 종목 코드
    private Long execQty;          // 체결 수량
    private Long execTotPrice;     // 체결 총 금액
    private OffsetDateTime execTime; // 체결 시각
}