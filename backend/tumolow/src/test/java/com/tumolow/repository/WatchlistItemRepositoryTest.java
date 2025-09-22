package com.tumolow.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tumolow.config.JpaAuditingConfig;
import com.tumolow.entity.WatchlistItem;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;

/**
 * JPA 슬라이스 테스트: WatchlistItemRepository 검증
 */
@DataJpaTest
@ActiveProfiles("test")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(JpaAuditingConfig.class)
class WatchlistItemRepositoryTest {

    @Autowired
    private WatchlistItemRepository repository;

    @Test
    @DisplayName("findAllByUserId: 저장 후 조회 시 코드 목록 일치")
    void findAllByUserId_ShouldReturnSavedItems() {
        repository.save(WatchlistItem.builder().userId(1L).stockCode("005930").build());
        repository.save(WatchlistItem.builder().userId(1L).stockCode("096530").build());

        List<WatchlistItem> list = repository.findAllByUserId(1L);
        assertEquals(2, list.size());
    }

    @Test
    @DisplayName("existsByUserIdAndStockCode: 존재 여부 true/false 반환")
    void existsByUserIdAndStockCode_ShouldWork() {
        repository.save(WatchlistItem.builder().userId(2L).stockCode("005930").build());

        assertTrue(repository.existsByUserIdAndStockCode(2L, "005930"));
        assertFalse(repository.existsByUserIdAndStockCode(2L, "000660"));
    }

    @Test
    @DisplayName("deleteByUserIdAndStockCode: 삭제 후 존재 false")
    void deleteByUserIdAndStockCode_ShouldDelete() {
        repository.save(WatchlistItem.builder().userId(3L).stockCode("005930").build());
        repository.deleteByUserIdAndStockCode(3L, "005930");
        assertFalse(repository.existsByUserIdAndStockCode(3L, "005930"));
    }
}


