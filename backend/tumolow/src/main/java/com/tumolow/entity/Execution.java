package com.tumolow.entity;

import com.tumolow.enums.PriceType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "executions", indexes = {
        @Index(name = "idx_execution_user_id", columnList = "user_id"),
        @Index(name = "idx_execution_order_id", columnList = "order_id"),
        @Index(name = "idx_execution_stock_code", columnList = "stock_code"),
        @Index(name = "idx_execution_exec_time", columnList = "exec_time"),
        @Index(name = "idx_execution_user_competition", columnList = "user_id, competition_id"),
        @Index(name = "idx_execution_competition_id", columnList = "competition_id")
})
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Execution {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "exec_id")
    private Long execId;  // 체결 ID

    @Column(name = "order_id", nullable = false)
    private Long orderId;  // 주문 ID

    @Column(name = "user_id", nullable = false)
    private Long userId;  // 사용자 ID

    @Column(name = "stock_code", nullable = false, length = 20)
    private String stockCode;  // 종목 코드

    @Column(name = "exec_price", nullable = false)
    private Long execPrice;  // 체결가

    @Column(name = "exec_qty", nullable = false)
    private Long execQty;  // 체결 수량

    @Column(name = "exec_tot_price", nullable = false)
    private Long execTotPrice;  // 체결 총 금액

    @CreationTimestamp
    @Column(name = "exec_time", nullable = false, columnDefinition = "TIMESTAMPTZ")
    private OffsetDateTime execTime;  // 체결 시각

    @Enumerated(EnumType.STRING)
    @Column(name = "price_type", nullable = false, length = 10)
    private PriceType priceType;  // 체결 유형 (LIMIT/MARKET)

    @Column(name = "competition_id", nullable = false)
    private Long competitionId;  // 대회 ID
}