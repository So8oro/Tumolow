package com.tumolow.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.tumolow.dto.StockInfo;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;

import java.util.List;

@Data
@Builder
@RequiredArgsConstructor
@AllArgsConstructor
public class RankingResponse {
    long baseTime;
    Criteria criteria;
    int count;

    @JsonProperty("Out")
    List<StockInfo> out;

    @Data
    @AllArgsConstructor
    public static class Criteria {
        String ranking;
    }
}