package com.tumolow.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class QuoteItem {
    Long price;
    Long qty;
    Long delta;
}
