package com.tumolow.dto.external;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import lombok.Getter;

@Getter
@JsonIgnoreProperties(ignoreUnknown = true)
public class DbRestMultiPriceResponse {
    @JsonProperty("Out")
    private List<MultiPriceItem> out;

    @Getter
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class MultiPriceItem {
        @JsonProperty("Iscd")
        private String stockCode;

        @JsonProperty("Prpr")
        private Long price;

        @JsonProperty("Hprc")
        private Long high;

        @JsonProperty("Lprc")
        private Long low;

        @JsonProperty("Oprc")
        private Long open;

        @JsonProperty("Sdpr")
        private Long standard;

        @JsonProperty("PrdyVrss")
        private Long change;

        @JsonProperty("PrdyCtrt")
        private Double changeRate;
    }
}
