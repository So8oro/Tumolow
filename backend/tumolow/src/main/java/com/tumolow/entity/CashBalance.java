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
 * CashBalance
 *
 * - 사용자별 예수금 잔액을 보관하는 도메인 엔티티입니다.
 * - "나"(my) 전용이 아닌 범용 도메인 모델이므로, entity 패키지에 위치합니다.
 * - 단순 조회/갱신을 고려하여 userId(Long)로 매핑합니다. 필요 시 연관관계로 확장 가능합니다.
 */
@Entity
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(
        name = "cash_balances",
        indexes = {
                @Index(name = "idx_cash_balance_user_id", columnList = "user_id", unique = true)
        }
)
public class CashBalance extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 사용자 식별자. 한 사용자당 하나의 예수금 레코드를 갖도록 unique 제약을 둡니다.
     */
    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    /**
     * 예수금 잔액. 음수는 허용하지 않는다고 가정합니다.
     */
    @Column(name = "balance", nullable = false)
    private Long balance;

    /**
     * 잔액을 지정 값으로 갱신합니다.
     * - 음수 잔액은 허용하지 않습니다.
     * - 내부 서비스 로직에서 초기화/변경에 사용합니다.
     */
    public void updateBalance(long newBalance) {
        if (newBalance < 0) {
            throw new IllegalArgumentException("balance must be non-negative");
        }
        this.balance = newBalance;
    }
}


