package com.tumolow.dto;

import lombok.Builder;
import lombok.Value;
import java.util.List;

@Value
@Builder
public class CandleApiResponse {
    List<CandleDataResponse> out;
}