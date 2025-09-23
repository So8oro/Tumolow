package com.tumolow.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tumolow.config.JpaAuditingConfig;
import com.tumolow.entity.HoldingItem;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;

/**
 * JPA 슬라이스 테스트: HoldingItemRepository 검증
 */
@DataJpaTest
@ActiveProfiles("test")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(JpaAuditingConfig.class)
class HoldingItemRepositoryTest {

    @Autowired
    private HoldingItemRepository repository;

    @Test
    @DisplayName("findAllByUserId: 저장 후 조회 시 목록 크기 일치")
    void findAllByUserId_ShouldReturnSavedItems() {
        repository.save(HoldingItem.builder().userId(1L).stockCode("005930").avgPrice(60000L).qty(50L).build());
        repository.save(HoldingItem.builder().userId(1L).stockCode("096530").avgPrice(60000L).qty(100L).build());

        List<HoldingItem> list = repository.findAllByUserId(1L);
        assertEquals(2, list.size());
    }

    @Test
    @DisplayName("existsByUserIdAndStockCode: 존재 여부 true/false 반환")
    void existsByUserIdAndStockCode_ShouldWork() {
        repository.save(HoldingItem.builder().userId(2L).stockCode("005930").avgPrice(60000L).qty(1L).build());

        assertTrue(repository.existsByUserIdAndStockCode(2L, "005930"));
        assertFalse(repository.existsByUserIdAndStockCode(2L, "000660"));
    }

    @Test
    @DisplayName("findByUserIdAndStockCode: 저장 후 단건 조회")
    void findByUserIdAndStockCode_ShouldFind() {
        repository.save(HoldingItem.builder().userId(3L).stockCode("005930").avgPrice(60000L).qty(10L).build());

        Optional<HoldingItem> opt = repository.findByUserIdAndStockCode(3L, "005930");
        assertTrue(opt.isPresent());
        assertEquals(10L, opt.get().getQty());
    }

    @Test
    @DisplayName("deleteByUserIdAndStockCode: 삭제 후 존재 false")
    void deleteByUserIdAndStockCode_ShouldDelete() {
        repository.save(HoldingItem.builder().userId(4L).stockCode("005930").avgPrice(60000L).qty(5L).build());
        repository.deleteByUserIdAndStockCode(4L, "005930");
        assertFalse(repository.existsByUserIdAndStockCode(4L, "005930"));
    }
}


