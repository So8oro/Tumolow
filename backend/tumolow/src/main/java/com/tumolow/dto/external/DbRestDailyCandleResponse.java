package com.tumolow.dto.external;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class DbRestDailyCandleResponse {
    @JsonProperty("Out")
    private List<DailyCandleItem> out;

    @Getter
    @Builder
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class DailyCandleItem {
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