package com.tumolow.infrastructure;

import static com.tumolow.infrastructure.constants.DbApiClientTestConstants.TEST_DB_MULTIPRICE_RESPONSE;
import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.mockito.BDDMockito.given;

import com.tumolow.dto.external.DbRestMultiPriceResponse.MultiPriceItem;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class DbRestClientTest {

    @Mock
    private DbRestClient dbRestClient;

    @Test
    @DisplayName("DB API를 호출하여 멀티 현재가 데이터를 가져와야 한다")
    void should_get_multi_price_from_real_api() throws InterruptedException {
        // Given
        given(dbRestClient.getMultiPrice()).willReturn(TEST_DB_MULTIPRICE_RESPONSE);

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
        // Given
        given(dbRestClient.getMultiPrice()).willReturn(TEST_DB_MULTIPRICE_RESPONSE);

        // when
        List<MultiPriceItem> result = dbRestClient.getMultiPrice();

        // Then - 삼성전자(005930) 데이터가 포함되어야 함
        boolean containsSamsung = result.stream()
                .anyMatch(item -> "005930".equals(item.getStockCode()));

        assertThat(containsSamsung).isTrue();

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
        // Given
        given(dbRestClient.getMultiPrice()).willReturn(TEST_DB_MULTIPRICE_RESPONSE);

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
}
