package com.tumolow.infrastructure;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

import com.tumolow.dto.external.DbRestMultiPriceResponse.MultiPriceItem;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class DbRestClientTest {

    @Autowired
    private DbRestClient dbRestClient;

    @Test
    @DisplayName("DB API를 호출하여 멀티 현재가 데이터를 가져와야 한다")
    void should_get_multi_price_from_real_api() throws InterruptedException {
        // when & then
        List<MultiPriceItem> result = assertDoesNotThrow(() -> dbRestClient.getMultiPrice());

        assertThat(result).isNotNull();
        assertThat(result).isNotEmpty();

        MultiPriceItem firstItem = result.get(0);
        assertThat(firstItem.getStockCode()).isNotNull().isNotEmpty();
        assertThat(firstItem.getPrice()).isNotNull().isPositive();

        Thread.sleep(1000);
    }

    @Test
    @DisplayName("삼성전자 데이터가 응답에 포함되어야 한다")
    void should_contain_samsung_electronics_data() throws InterruptedException {
        // when
        List<MultiPriceItem> result = dbRestClient.getMultiPrice();

        // Then - 삼성전자(005930) 데이터가 포함되어야 함
        boolean containsSamsung = result.stream()
                .anyMatch(item -> "005930".equals(item.getStockCode()));

        assertThat(containsSamsung).isTrue();

        // 삼성전자 데이터 상세 검증
        MultiPriceItem samsung = result.stream()
                .filter(item -> "005930".equals(item.getStockCode()))
                .findFirst()
                .orElseThrow();

        assertThat(samsung.getPrice()).isPositive();
        assertThat(samsung.getHigh()).isGreaterThanOrEqualTo(samsung.getLow());

        Thread.sleep(1000);
    }

    @Test
    @DisplayName("모든 종목 데이터의 기본 필드가 유효해야 한다")
    void should_have_valid_basic_fields_for_all_stocks() throws InterruptedException {
        // When
        List<MultiPriceItem> result = dbRestClient.getMultiPrice();

        // Then
        assertThat(result).allSatisfy(item -> {
            assertThat(item.getStockCode()).isNotNull().isNotEmpty();
            assertThat(item.getPrice()).isNotNull().isNotNegative();
            assertThat(item.getHigh()).isNotNull().isNotNegative();
            assertThat(item.getLow()).isNotNull().isNotNegative();
            assertThat(item.getOpen()).isNotNull().isNotNegative();
            assertThat(item.getStandard()).isNotNull().isNotNegative();
            assertThat(item.getChangeRate()).isNotNull();

            if (item.getHigh() > 0 && item.getLow() > 0) {
                assertThat(item.getHigh()).isGreaterThanOrEqualTo(item.getLow());
            }
        });

        Thread.sleep(1000);
    }

    @Test
    @DisplayName("API 응답 시간이 10초 이내여야 한다")
    void should_respond_within_10_seconds() throws InterruptedException {
        // Given
        long startTime = System.currentTimeMillis();

        // When
        List<MultiPriceItem> result = dbRestClient.getMultiPrice();

        // Then
        long endTime = System.currentTimeMillis();
        long responseTime = endTime - startTime;

        assertThat(result).isNotEmpty();
        assertThat(responseTime).isLessThan(10000);

        Thread.sleep(1000);
    }
}
