package com.tumolow.dto.request;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.tumolow.dto.OrderDto;
import com.tumolow.enums.OrderType;
import com.tumolow.enums.PriceType;
import com.tumolow.enums.Side;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class PlaceOrderRequest {
    @JsonProperty("stockCode")
    private String stockCode;

    @JsonProperty("side")
    private Side side;

    @JsonProperty("orderType")
    private OrderType orderType;

    @JsonProperty("priceType")
    private PriceType priceType;

    @JsonProperty("orderPrice")
    private Long orderPrice;

    @JsonProperty("orderQty")
    private Long orderQty;

    public OrderDto toOrderDto(Long competitionId) {
        Long price = this.orderPrice;
        if (this.priceType == PriceType.MARKET && price == null) {
            price = 0L;
        }

        return OrderDto.builder()
                .side(this.side)
                .orderType(this.orderType)
                .priceType(this.priceType)
                .orderPrice(price)
                .orderQty(this.orderQty)
                .stockCode(this.stockCode)
                .competitionId(competitionId)
                .build();
    }
}
