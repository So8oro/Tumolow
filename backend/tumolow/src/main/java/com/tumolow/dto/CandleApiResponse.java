package com.tumolow.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Value;
import java.util.List;

@Value
@Builder
public class CandleApiResponse {
    @JsonProperty("Out")
    List<CandleDataResponse> out;
}