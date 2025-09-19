package com.tumolow.dto;

import com.tumolow.dto.response.CancelOrderResponse;
import com.tumolow.dto.response.CommonOrderResponse;
import com.tumolow.dto.response.FoundOrderResponse;
import com.tumolow.entity.Order;
import com.tumolow.entity.User;
import com.tumolow.enums.OrderStatus;
import com.tumolow.enums.OrderType;
import com.tumolow.enums.PriceType;
import com.tumolow.enums.Side;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderDto {
    private Long orderId;
    private Side side;
    private OrderType orderType;
    private PriceType priceType;
    private Long orderPrice;
    private Long orderQty;
    private Long userId;
    private String stockCode;
    private OrderStatus status;
    private Long filledQty;
    private Long createdAt;
    private Long updatedAt;
    private Long competitionId;
    private Long execPrice;
    private Long execQty;
    private Long execTotPrice;
    private Long execTime;
    private Long orderTime;

    public CommonOrderResponse toCommonOrderResponse() {
        return CommonOrderResponse.builder()
                .orderId(this.orderId)
                .side(this.side)
                .orderType(this.orderType)
                .priceType(this.priceType)
                .orderPrice(this.orderPrice)
                .orderQty(this.orderQty)
                .stockCode(this.stockCode)
                .orderTime(this.orderTime)
                .build();
    }

    public FoundOrderResponse toFoundOrderResponse() {
        return FoundOrderResponse.builder()
                .orderId(this.orderId)
                .side(this.side)
                .orderType(this.orderType)
                .priceType(this.priceType)
                .orderPrice(this.orderPrice)
                .orderQty(this.orderQty)
                .stockCode(this.stockCode)
                .orderTime(this.orderTime)
                .status(this.status)
                .execPrice(this.execPrice)
                .execQty(this.execQty)
                .execTotPrice(this.execTotPrice)
                .execTime(this.execTime)
                .build();
    }

    public CancelOrderResponse toCancelOrderResponse() {
        return CancelOrderResponse.builder()
                .orderId(this.orderId)
                .side(this.side)
                .orderType(this.orderType)
                .priceType(this.priceType)
                .orderPrice(this.orderPrice)
                .orderQty(this.orderQty)
                .stockCode(this.stockCode)
                .orderTime(this.orderTime)
                .status(this.status)
                .build();
    }

    public Order toEntity(User user) {
        return Order.builder()
                .side(this.side)
                .orderType(this.orderType)
                .priceType(this.priceType)
                .orderPrice(this.orderPrice)
                .orderQty(this.orderQty)
                .user(user)
                .stockCode(this.stockCode)
                .status(this.status != null ? this.status : OrderStatus.PENDING)
                .filledQty(this.filledQty != null ? this.filledQty : 0L)
                .competitionId(this.competitionId)
                .build();
    }
}