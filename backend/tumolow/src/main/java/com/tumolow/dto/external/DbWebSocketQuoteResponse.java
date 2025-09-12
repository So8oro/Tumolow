package com.tumolow.dto.external;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class DbWebSocketQuoteResponse {
    @JsonProperty("body")
    private Body body;

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Body {
        // 기본 정보
        @JsonProperty("ShrnIscd")
        private String stockCode;

        @JsonProperty("BsopHour")
        private String time;

        // 매도호가 (Ask) 1-10
        @JsonProperty("askp1")
        private String askPrice1;
        @JsonProperty("askp2")
        private String askPrice2;
        @JsonProperty("askp3")
        private String askPrice3;
        @JsonProperty("askp4")
        private String askPrice4;
        @JsonProperty("askp5")
        private String askPrice5;
        @JsonProperty("askp6")
        private String askPrice6;
        @JsonProperty("askp7")
        private String askPrice7;
        @JsonProperty("askp8")
        private String askPrice8;
        @JsonProperty("askp9")
        private String askPrice9;
        @JsonProperty("askp10")
        private String askPrice10;

        // 매도호가 잔량
        @JsonProperty("AskpRsqn1")
        private String askQty1;
        @JsonProperty("AskpRsqn2")
        private String askQty2;
        @JsonProperty("AskpRsqn3")
        private String askQty3;
        @JsonProperty("AskpRsqn4")
        private String askQty4;
        @JsonProperty("AskpRsqn5")
        private String askQty5;
        @JsonProperty("AskpRsqn6")
        private String askQty6;
        @JsonProperty("AskpRsqn7")
        private String askQty7;
        @JsonProperty("AskpRsqn8")
        private String askQty8;
        @JsonProperty("AskpRsqn9")
        private String askQty9;
        @JsonProperty("AskpRsqn10")
        private String askQty10;

        // 매도호가 잔량 증감
        @JsonProperty("AskpRsqnicdc1")
        private String askQtyDelta1;
        @JsonProperty("AskpRsqnicdc2")
        private String askQtyDelta2;
        @JsonProperty("AskpRsqnicdc3")
        private String askQtyDelta3;
        @JsonProperty("AskpRsqnicdc4")
        private String askQtyDelta4;
        @JsonProperty("AskpRsqnicdc5")
        private String askQtyDelta5;
        @JsonProperty("AskpRsqnicdc6")
        private String askQtyDelta6;
        @JsonProperty("AskpRsqnicdc7")
        private String askQtyDelta7;
        @JsonProperty("AskpRsqnicdc8")
        private String askQtyDelta8;
        @JsonProperty("AskpRsqnicdc9")
        private String askQtyDelta9;
        @JsonProperty("AskpRsqnicdc10")
        private String askQtyDelta10;

        // 매수호가 (Bid) 1-10
        @JsonProperty("bidp1")
        private String bidPrice1;
        @JsonProperty("bidp2")
        private String bidPrice2;
        @JsonProperty("bidp3")
        private String bidPrice3;
        @JsonProperty("bidp4")
        private String bidPrice4;
        @JsonProperty("bidp5")
        private String bidPrice5;
        @JsonProperty("bidp6")
        private String bidPrice6;
        @JsonProperty("bidp7")
        private String bidPrice7;
        @JsonProperty("bidp8")
        private String bidPrice8;
        @JsonProperty("bidp9")
        private String bidPrice9;
        @JsonProperty("bidp10")
        private String bidPrice10;

        // 매수호가 잔량
        @JsonProperty("BidpRsqn1")
        private String bidQty1;
        @JsonProperty("BidpRsqn2")
        private String bidQty2;
        @JsonProperty("BidpRsqn3")
        private String bidQty3;
        @JsonProperty("BidpRsqn4")
        private String bidQty4;
        @JsonProperty("BidpRsqn5")
        private String bidQty5;
        @JsonProperty("BidpRsqn6")
        private String bidQty6;
        @JsonProperty("BidpRsqn7")
        private String bidQty7;
        @JsonProperty("BidpRsqn8")
        private String bidQty8;
        @JsonProperty("BidpRsqn9")
        private String bidQty9;
        @JsonProperty("BidpRsqn10")
        private String bidQty10;

        // 매수호가 잔량 증감
        @JsonProperty("BidpRsqnicdc1")
        private String bidQtyDelta1;
        @JsonProperty("BidpRsqnicdc2")
        private String bidQtyDelta2;
        @JsonProperty("BidpRsqnicdc3")
        private String bidQtyDelta3;
        @JsonProperty("BidpRsqnicdc4")
        private String bidQtyDelta4;
        @JsonProperty("BidpRsqnicdc5")
        private String bidQtyDelta5;
        @JsonProperty("BidpRsqnicdc6")
        private String bidQtyDelta6;
        @JsonProperty("BidpRsqnicdc7")
        private String bidQtyDelta7;
        @JsonProperty("BidpRsqnicdc8")
        private String bidQtyDelta8;
        @JsonProperty("BidpRsqnicdc9")
        private String bidQtyDelta9;
        @JsonProperty("BidpRsqnicdc10")
        private String bidQtyDelta10;
    }
}
