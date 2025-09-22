package com.tumolow.dto.response;

import com.tumolow.enums.OrderStatus;
import com.tumolow.enums.OrderType;
import com.tumolow.enums.PriceType;
import com.tumolow.enums.Side;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FoundOrderResponse {
    private Long orderId;
    private Side side;
    private OrderType orderType;
    private PriceType priceType;
    private Long orderPrice;
    private Long orderQty;
    private String stockCode;
    private Long orderTime;
    private OrderStatus status;
    private Long execPrice;
    private Long execQty;
    private Long execTotPrice;
    private Long execTime;
}
