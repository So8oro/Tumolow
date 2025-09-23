package com.tumolow.dto.external;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class DbRestMonthlyCandleResponse {
    @JsonProperty("Out")
    private List<MonthlyCandleItem> out;

    @Getter
    @Builder
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class MonthlyCandleItem {
        @JsonProperty("Date")
        private String date;

        @JsonProperty("Prpr")
        private String close;

        @JsonProperty("Oprc")
        private String open;

        @JsonProperty("Hprc")
        private String high;

        @JsonProperty("Lprc")
        private String low;

        @JsonProperty("AcmlVol")
        private String volume;
    }
}