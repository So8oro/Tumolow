package com.tumolow.dto.external;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class DbRestWeeklyCandleResponse {
    @JsonProperty("Out")
    private List<WeeklyCandleItem> out;

    @Getter
    @Builder
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class WeeklyCandleItem {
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

        @JsonProperty("CntgVol")
        private String volume;
    }
}