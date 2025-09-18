package com.tumolow.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tumolow.config.JpaAuditingConfig;
import com.tumolow.entity.CashBalance;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;

/**
 * JPA 슬라이스 테스트: CashBalanceRepository 검증
 */
@DataJpaTest
@ActiveProfiles("test")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(JpaAuditingConfig.class)
class CashBalanceRepositoryTest {

    @Autowired
    private CashBalanceRepository cashBalanceRepository;

    @Test
    @DisplayName("findByUserId: 존재 시 Optional.present 및 balance 일치")
    void findByUserId_WhenExists_ShouldReturnEntity() {
        // given
        CashBalance cb = CashBalance.builder()
                .userId(100L)
                .balance(9999L)
                .build();
        cashBalanceRepository.save(cb);

        // when
        Optional<CashBalance> found = cashBalanceRepository.findByUserId(100L);

        // then
        assertTrue(found.isPresent());
        assertEquals(9999L, found.get().getBalance());
    }

    @Test
    @DisplayName("findByUserId: 미존재 시 Optional.empty")
    void findByUserId_WhenAbsent_ShouldReturnEmpty() {
        // when
        Optional<CashBalance> found = cashBalanceRepository.findByUserId(200L);

        // then
        assertTrue(found.isEmpty());
    }
}


