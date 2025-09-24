package com.tumolow.entity;

import com.tumolow.dto.OrderDto;
import com.tumolow.enums.OrderStatus;
import com.tumolow.enums.OrderType;
import com.tumolow.enums.PriceType;
import com.tumolow.enums.Side;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(name = "orders", indexes = {
        @Index(name = "idx_user_competition_isdeleted", columnList = "user_id, competition_id, is_deleted"),
        @Index(name = "idx_user_isdeleted", columnList = "user_id, is_deleted")
})
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "order_id")
    private Long orderId;  // 주문 번호

    @Enumerated(EnumType.STRING)
    @Column(name = "side", nullable = false, length = 10)
    private Side side;   // BUY / SELL

    @Enumerated(EnumType.STRING)
    @Column(name = "order_type", nullable = false, length = 20)
    private OrderType orderType;  // NORMAL / RESERVED

    @Enumerated(EnumType.STRING)
    @Column(name = "price_type", nullable = false, length = 20)
    private PriceType priceType;  // MARKET / LIMIT

    @Column(name = "order_price")
    private Long orderPrice;   // 주문 가격

    @Column(name = "order_qty", nullable = false)
    private Long orderQty;     // 주문 수량

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;         // 유저

    @Column(name = "stock_code", nullable = false, length = 20)
    private String stockCode;  // 종목 코드

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 20)
    private OrderStatus status = OrderStatus.PENDING;

    @Builder.Default
    @Column(name = "filled_qty")
    private Long filledQty = 0L;   // 체결 수량

    @Builder.Default
    @Column(name = "is_deleted")
    private Boolean isDeleted = false; // 삭제 여부

    @CreationTimestamp
    @Column(name = "created_at", updatable = false, columnDefinition = "TIMESTAMPTZ")
    private OffsetDateTime createdAt;  // 주문 시각

    @UpdateTimestamp
    @Column(name = "updated_at", columnDefinition = "TIMESTAMPTZ")
    private OffsetDateTime updatedAt;  // 갱신 시각

    @Column(name = "competition_id", nullable = false)
    private Long competitionId;   // 대회 ID

    public void delete() {
        this.isDeleted = true;
    }

    public OrderDto toDto() {
        return OrderDto.builder()
                .orderId(this.orderId)
                .side(this.side)
                .orderType(this.orderType)
                .priceType(this.priceType)
                .orderPrice(this.orderPrice)
                .orderQty(this.orderQty)
                .userId(this.user != null ? this.user.getUserId() : null)
                .stockCode(this.stockCode)
                .status(this.status)
                .filledQty(this.filledQty)
                .createdAt(this.createdAt != null ? this.createdAt.toInstant().toEpochMilli() : null)
                .updatedAt(this.updatedAt != null ? this.updatedAt.toInstant().toEpochMilli() : null)
                .competitionId(this.competitionId)
                .orderTime(this.createdAt != null ? this.createdAt.toInstant().toEpochMilli() : null)
                .build();
    }
}
