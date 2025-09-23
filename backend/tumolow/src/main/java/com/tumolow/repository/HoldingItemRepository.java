package com.tumolow.repository;

import com.tumolow.entity.HoldingItem;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * HoldingItemRepository
 *
 * - 사용자별 보유 종목을 저장/조회/삭제하는 JPA 리포지토리입니다.
 */
public interface HoldingItemRepository extends JpaRepository<HoldingItem, Long> {

    List<HoldingItem> findAllByUserId(Long userId);

    Optional<HoldingItem> findByUserIdAndStockCode(Long userId, String stockCode);

    boolean existsByUserIdAndStockCode(Long userId, String stockCode);

    void deleteByUserIdAndStockCode(Long userId, String stockCode);
}


