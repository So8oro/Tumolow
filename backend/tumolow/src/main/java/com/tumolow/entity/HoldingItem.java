package com.tumolow.entity;

import com.tumolow.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * HoldingItem
 *
 * - 사용자별 보유 종목 한 건을 표현하는 엔티티입니다.
 * - 한 행이 (userId, stockCode) 한 쌍을 의미합니다.
 * - (user_id, stock_code) 복합 유니크 인덱스로 중복을 방지합니다.
 */
@Entity
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(
        name = "holding_items",
        indexes = {
                @Index(name = "idx_holding_user_stock", columnList = "user_id, stock_code", unique = true),
                @Index(name = "idx_holding_user", columnList = "user_id")
        }
)
public class HoldingItem extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "stock_code", nullable = false, length = 20)
    private String stockCode;

    @Column(name = "avg_price", nullable = false)
    private Long avgPrice;

    @Column(name = "qty", nullable = false)
    private Long qty;
}


