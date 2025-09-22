package com.tumolow.repository;

import com.tumolow.entity.WatchlistItem;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * WatchlistItemRepository
 *
 * - 사용자별 관심 종목을 저장/조회/삭제하는 JPA 리포지토리입니다.
 */
public interface WatchlistItemRepository extends JpaRepository<WatchlistItem, Long> {

    List<WatchlistItem> findAllByUserId(Long userId);

    // 중복 종목 존재 여부 조회 - 저장 전 중복 체크
    boolean existsByUserIdAndStockCode(Long userId, String stockCode);

    void deleteByUserIdAndStockCode(Long userId, String stockCode);
}


