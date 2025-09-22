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
 * CompetitionRankEntry
 *
 * - 특정 baseTime 시점의 사용자 랭킹 스냅샷을 저장합니다.
 */
@Entity
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(
        name = "competition_ranks",
        indexes = {
                @Index(name = "idx_rank_baseTime_rank", columnList = "base_time, rank"),
                @Index(name = "idx_rank_baseTime_user", columnList = "base_time, user_id"),
                @Index(name = "idx_rank_baseTime_desc", columnList = "base_time")
        }
)
public class CompetitionRankEntry extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "base_time", nullable = false)
    private Long baseTime; // 집계 기준 시각(epoch millis)

    @Column(name = "rank", nullable = false)
    private Integer rank;  // 1부터 시작

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "nickname", nullable = false, length = 100)
    private String nickname;

    @Column(name = "total_assets", nullable = false)
    private Long totalAssets;

    @Column(name = "return_rate", nullable = false)
    private Double returnRate;
}


