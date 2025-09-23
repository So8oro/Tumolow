package com.tumolow.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class QuoteEvent {
    private String stockCode;
    private QuoteInfo quoteInfo;
}
