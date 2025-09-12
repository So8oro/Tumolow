package com.tumolow.util;

import static org.assertj.core.api.Assertions.assertThat;

import com.tumolow.dto.ExecInfo;
import com.tumolow.dto.QuoteInfo;
import com.tumolow.dto.QuoteItem;
import com.tumolow.dto.external.DbWebSocketExecResponse;
import com.tumolow.dto.external.DbWebSocketQuoteResponse;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class DbResponseParserTest {

    @Test
    @DisplayName("정상적인 호가 데이터를 파싱해야 한다")
    void should_parse_quote_message_with_normal_data() {
        // Given
        DbWebSocketQuoteResponse response = createQuoteResponse();

        // When
        QuoteInfo result = DbResponseParser.parseQuoteMessage(response);

        // Then
        assertThat(result.getStockCode()).isEqualTo("005930");
        assertThat(result.getBaseTime()).isPositive();

        // 매도호가 검증
        QuoteItem ask1 = result.getAsk().get("1");
        assertThat(ask1.getPrice()).isEqualTo(85000L);
        assertThat(ask1.getQty()).isEqualTo(100L);
        assertThat(ask1.getDelta()).isEqualTo(5L);

        // 매수호가 검증
        QuoteItem bid1 = result.getBuy().get("1");
        assertThat(bid1.getPrice()).isEqualTo(84900L);
        assertThat(bid1.getQty()).isEqualTo(200L);
        assertThat(bid1.getDelta()).isEqualTo(-10L);
    }

    @Test
    @DisplayName("정상적인 체결 데이터를 파싱해야 한다")
    void should_parse_exec_message_with_normal_data() {
        // Given
        DbWebSocketExecResponse response = createExecResponse();

        // When
        ExecInfo result = DbResponseParser.parseExecMessage(response);

        // Then
        assertThat(result.getStockCode()).isEqualTo("000660");
        assertThat(result.getPrice()).isEqualTo(510000L);
        assertThat(result.getHigh()).isEqualTo(515000L);
        assertThat(result.getLow()).isEqualTo(505000L);
        assertThat(result.getOpen()).isEqualTo(508000L);
        assertThat(result.getStandard()).isEqualTo(510000L);
        assertThat(result.getChange()).isEqualTo(2000L);
        assertThat(result.getChangeRate()).isEqualTo(0.39);
        assertThat(result.getVolume()).isEqualTo(1500000L);
        assertThat(result.getAmount()).isEqualTo(765000000L);
    }

    @Test
    @DisplayName("비정상적인 호가 데이터의 값은 0이 되어야 한다")
    void should_parse_quote_message_with_abnormal_data() {
        // Given
        DbWebSocketQuoteResponse response = createQuoteResponseWithNulls();

        // When
        QuoteInfo result = DbResponseParser.parseQuoteMessage(response);

        // Then
        assertThat(result.getStockCode()).isEqualTo("005930");

        // null 값은 0으로 변환
        QuoteItem ask1 = result.getAsk().get("1");
        assertThat(ask1.getPrice()).isEqualTo(0L);
        assertThat(ask1.getQty()).isEqualTo(0L);
        assertThat(ask1.getDelta()).isEqualTo(0L);
    }

    // ===== helper =====

    private DbWebSocketQuoteResponse createQuoteResponse() {
        DbWebSocketQuoteResponse.Body body = new DbWebSocketQuoteResponse.Body(
                "005930", "090000",
                // 매도호가
                "85000", "85100", "85200", "85300", "85400",
                "85500", "85600", "85700", "85800", "85900",
                // 매도호가 잔량
                "100", "150", "200", "250", "300",
                "350", "400", "450", "500", "550",
                // 매도호가 증감
                "5", "10", "15", "20", "25",
                "30", "35", "40", "45", "50",
                // 매수호가
                "84900", "84800", "84700", "84600", "84500",
                "84400", "84300", "84200", "84100", "84000",
                // 매수호가 잔량
                "200", "250", "300", "350", "400",
                "450", "500", "550", "600", "650",
                // 매수호가 증감
                "-10", "-15", "-20", "-25", "-30",
                "-35", "-40", "-45", "-50", "-55"
        );
        return new DbWebSocketQuoteResponse(body);
    }

    private DbWebSocketQuoteResponse createQuoteResponseWithNulls() {
        DbWebSocketQuoteResponse.Body body = new DbWebSocketQuoteResponse.Body(
                "005930", "090000",
                // 매도호가 - 일부 null
                null, "", "85200", "85300", "85400",
                "85500", "85600", "85700", "85800", "85900",
                // 매도호가 잔량 - 일부 null
                null, "", "200", "250", "300",
                "350", "400", "450", "500", "550",
                // 매도호가 증감 - 일부 null
                null, "", "15", "20", "25",
                "30", "35", "40", "45", "50",
                // 매수호가
                "84900", "84800", "84700", "84600", "84500",
                "84400", "84300", "84200", "84100", "84000",
                // 매수호가 잔량
                "200", "250", "300", "350", "400",
                "450", "500", "550", "600", "650",
                // 매수호가 증감
                "-10", "-15", "-20", "-25", "-30",
                "-35", "-40", "-45", "-50", "-55"
        );
        return new DbWebSocketQuoteResponse(body);
    }

    private DbWebSocketExecResponse createExecResponse() {
        DbWebSocketExecResponse.Body body = new DbWebSocketExecResponse.Body(
                "000660", // stockCode
                "510000", // price
                "515000", // high
                "505000", // low
                "508000", // open
                "510000", // standard
                "2000",   // change
                "0.39",   // changeRate
                "1500000", // volume
                "765000000", // amount
                "153000"  // time
        );
        return new DbWebSocketExecResponse(body);
    }
}
