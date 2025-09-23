package com.tumolow.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.ZonedDateTime;

@Entity
@Table(name = "minute_candles")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@IdClass(CandleId.class)
public class MinuteCandle {
    @Id
    @Column(name = "time")
    private ZonedDateTime time;

    @Id
    @Column(name = "stock_code", length = 20)
    private String stockCode;

    @Column(name = "volume")
    private Long volume;

    @Column(name = "low")
    private Long low;

    @Column(name = "open")
    private Long open;

    @Column(name = "close")
    private Long close;

    @Column(name = "high")
    private Long high;
}