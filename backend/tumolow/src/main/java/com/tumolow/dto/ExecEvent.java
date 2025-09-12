package com.tumolow.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ExecEvent {
    private String stockCode;
    private ExecInfo execInfo;
}
