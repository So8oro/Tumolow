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
public class DbWebSocketExecResponse {
    @JsonProperty("body")
    private Body body;

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Body {
        @JsonProperty("ShrnIscd")
        private String stockCode;

        @JsonProperty("StckPrpr")
        private String price;

        @JsonProperty("StckHgpr")
        private String high;

        @JsonProperty("StckLwpr")
        private String low;

        @JsonProperty("StckOprc")
        private String open;

        @JsonProperty("StckSdpr")
        private String standard;

        @JsonProperty("PrdyVrss")
        private String change;

        @JsonProperty("PrdyCtrt")
        private String changeRate;

        @JsonProperty("AcmlVol")
        private String volume;

        @JsonProperty("AcmlTrpbmn")
        private String amount;

        @JsonProperty("StckCntghour")
        private String time;
    }
}
