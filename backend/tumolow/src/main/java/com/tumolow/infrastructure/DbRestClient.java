package com.tumolow.infrastructure;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tumolow.constants.StockSymbols;
import com.tumolow.dto.external.DbRestDailyCandleResponse;
import com.tumolow.dto.external.DbRestMinuteCandleResponse;
import com.tumolow.dto.external.DbRestMonthlyCandleResponse;
import com.tumolow.dto.external.DbRestMultiPriceResponse;
import com.tumolow.dto.external.DbRestMultiPriceResponse.MultiPriceItem;
import com.tumolow.dto.external.DbRestWeeklyCandleResponse;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

@Component
@RequiredArgsConstructor
@Slf4j
public class DbRestClient {
    private final String DB_BASE_URL = "https://openapi.dbsec.co.kr:8443";
    private final String DB_MULTIPRICE_URI = "/api/v1/quote/kr-stock/inquiry/multiprice";
    private final String DB_MINUTE_CHART_URI = "/api/v1/quote/kr-chart/min";
    private final String DB_DAILY_CHART_URI = "/api/v1/quote/kr-chart/day";
    private final String DB_WEEKLY_CHART_URI = "/api/v1/quote/kr-chart/week";
    private final String DB_MONTHLY_CHART_URI = "/api/v1/quote/kr-chart/month";
    private final String CONTENT_TYPE_HEADER_VALUE = "application/json; charset=utf-8";

    private final DbAuthenticationManager dbAuthenticationManager;
    private final ObjectMapper objectMapper = new ObjectMapper();
    // private final List<String> symbols = new ArrayList<>(List.of("005930", "003780"));

    private final Map<Integer, Long> lastRequestTimeByGroup = new ConcurrentHashMap<>();
    private final long REQUEST_INTERVAL_MS = 500; // 500ms = 2 requests per second

    public List<MultiPriceItem> getMultiPrice() {
        List<MultiPriceItem> result = new ArrayList<>();
        for (int i = 0; i < StockSymbols.ALL_GROUPS.size(); i++) {
            List<String> symbols = StockSymbols.ALL_GROUPS.get(i);
            if (!symbols.isEmpty()) {
                result.addAll(getMultiPriceFromDb(i, symbols).getOut());
            }
        }
        return result;
    }

    private DbRestMultiPriceResponse getMultiPriceFromDb(int groupId, List<String> symbols) {
        Map<String, Object> in = new HashMap<>();
        in.put("dataCnt", symbols.size());

        for (int i = 0; i < symbols.size(); ++i) {
            in.put("InputCondMrktDivCode" + (i + 1), "J");
            in.put("InputIscd" + (i + 1), symbols.get(i));
        }

        Map<String, Object> body = Map.of("In", in);

        WebClient client = WebClient.builder()
                .baseUrl(DB_BASE_URL)
                .build();

        return client.post()
                .uri(DB_MULTIPRICE_URI)
                .header("Content-Type", CONTENT_TYPE_HEADER_VALUE)
                .header("authorization", "Bearer " + dbAuthenticationManager.getDbAccessToken(groupId))
                .header("cont_yn", "N")
                .bodyValue(body)
                .retrieve()
                .bodyToMono(DbRestMultiPriceResponse.class)
                .block();
    }

    private void waitForRateLimit(int groupId) {
        Long lastRequestTime = lastRequestTimeByGroup.get(groupId);
        if (lastRequestTime != null) {
            long timeSinceLastRequest = System.currentTimeMillis() - lastRequestTime;
            if (timeSinceLastRequest < REQUEST_INTERVAL_MS) {
                try {
                    Thread.sleep(REQUEST_INTERVAL_MS - timeSinceLastRequest);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    throw new RuntimeException("Thread interrupted while waiting for rate limit", e);
                }
            }
        }
        lastRequestTimeByGroup.put(groupId, System.currentTimeMillis());
    }

    public List<DbRestMinuteCandleResponse.MinuteCandleItem> getMinuteCandleDataRange(int groupId, String stockCode,
                                                                                      String startDate,
                                                                                      String endDate) {
        List<DbRestMinuteCandleResponse.MinuteCandleItem> allData = new ArrayList<>();
        LocalDate start = LocalDate.parse(startDate, DateTimeFormatter.ofPattern("yyyyMMdd"));
        LocalDate end = LocalDate.parse(endDate, DateTimeFormatter.ofPattern("yyyyMMdd"));

        for (LocalDate date = start; !date.isAfter(end); date = date.plusDays(1)) {
            String dateStr = date.format(DateTimeFormatter.ofPattern("yyyyMMdd"));
            List<DbRestMinuteCandleResponse.MinuteCandleItem> dayData =
                    getMinuteCandleData(groupId, stockCode, dateStr);
            allData.addAll(dayData);
        }

        return allData;
    }

    public List<DbRestMinuteCandleResponse.MinuteCandleItem> getMinuteCandleData(int groupId, String stockCode,
                                                                                 String startDate) {
        waitForRateLimit(groupId);

        Map<String, Object> in = new HashMap<>();
        in.put("InputCondMrktDivCode", "J");
        in.put("InputIscd1", stockCode);
        in.put("InputDate1", startDate);
        in.put("InputDivXtick", "60");
        in.put("InputOrgAdjPrc", "1");
        in.put("dataCnt", "450");

        Map<String, Object> body = Map.of("In", in);

        WebClient client = WebClient.builder()
                .baseUrl(DB_BASE_URL)
                .build();

        DbRestMinuteCandleResponse response = client.post()
                .uri(DB_MINUTE_CHART_URI)
                .header("Content-Type", CONTENT_TYPE_HEADER_VALUE)
                .header("authorization", "Bearer " + dbAuthenticationManager.getDbAccessToken(groupId))
                .header("cont_yn", "N")
                .bodyValue(body)
                .retrieve()
                .bodyToMono(DbRestMinuteCandleResponse.class)
                .block();

        return response != null ? response.getOut() : new ArrayList<>();
    }

    public List<DbRestMinuteCandleResponse.MinuteCandleItem> getLast3MinuteCandleData(int groupId, String stockCode,
                                                                                      String startDate) {
        waitForRateLimit(groupId);

        Map<String, Object> in = new HashMap<>();
        in.put("InputCondMrktDivCode", "J");
        in.put("InputIscd1", stockCode);
        in.put("InputDate1", startDate);
        in.put("InputDivXtick", "60");
        in.put("InputOrgAdjPrc", "1");
        in.put("dataCnt", "3");

        Map<String, Object> body = Map.of("In", in);

        WebClient client = WebClient.builder()
                .baseUrl(DB_BASE_URL)
                .build();

        DbRestMinuteCandleResponse response = client.post()
                .uri(DB_MINUTE_CHART_URI)
                .header("Content-Type", CONTENT_TYPE_HEADER_VALUE)
                .header("authorization", "Bearer " + dbAuthenticationManager.getDbAccessToken(groupId))
                .header("cont_yn", "N")
                .bodyValue(body)
                .retrieve()
                .bodyToMono(DbRestMinuteCandleResponse.class)
                .block();

        return response != null ? response.getOut() : new ArrayList<>();
    }

    public List<DbRestDailyCandleResponse.DailyCandleItem> getDailyCandleData(int groupId, String stockCode,
                                                                              String startDate, String endDate) {
        waitForRateLimit(groupId);

        Map<String, Object> in = new HashMap<>();
        in.put("InputOrgAdjPrc", "1");
        in.put("InputCondMrktDivCode", "J");
        in.put("InputIscd1", stockCode);
        in.put("InputDate1", startDate);
        in.put("InputDate2", endDate);

        Map<String, Object> body = Map.of("In", in);

        WebClient client = WebClient.builder()
                .baseUrl(DB_BASE_URL)
                .build();

        DbRestDailyCandleResponse response = client.post()
                .uri(DB_DAILY_CHART_URI)
                .header("Content-Type", CONTENT_TYPE_HEADER_VALUE)
                .header("authorization", "Bearer " + dbAuthenticationManager.getDbAccessToken(groupId))
                .header("cont_yn", "N")
                .bodyValue(body)
                .retrieve()
                .bodyToMono(DbRestDailyCandleResponse.class)
                .block();

        return response != null ? response.getOut() : new ArrayList<>();
    }

    public List<DbRestWeeklyCandleResponse.WeeklyCandleItem> getWeeklyCandleData(int groupId, String stockCode,
                                                                                 String startDate, String endDate) {
        waitForRateLimit(groupId);

        Map<String, Object> in = new HashMap<>();
        in.put("InputCondMrktDivCode", "J");
        in.put("InputIscd1", stockCode);
        in.put("InputDate1", startDate);
        in.put("InputDate2", endDate);
        in.put("InputPeriodDivCode", "W");

        Map<String, Object> body = Map.of("In", in);

        WebClient client = WebClient.builder()
                .baseUrl(DB_BASE_URL)
                .build();

        DbRestWeeklyCandleResponse response = client.post()
                .uri(DB_WEEKLY_CHART_URI)
                .header("Content-Type", CONTENT_TYPE_HEADER_VALUE)
                .header("authorization", "Bearer " + dbAuthenticationManager.getDbAccessToken(groupId))
                .header("cont_yn", "N")
                .bodyValue(body)
                .retrieve()
                .bodyToMono(DbRestWeeklyCandleResponse.class)
                .block();

        return response != null ? response.getOut() : new ArrayList<>();
    }

    public List<DbRestMonthlyCandleResponse.MonthlyCandleItem> getMonthlyCandleData(int groupId, String stockCode,
                                                                                    String startDate, String endDate) {
        waitForRateLimit(groupId);

        Map<String, Object> in = new HashMap<>();
        in.put("InputCondMrktDivCode", "J");
        in.put("InputIscd1", stockCode);
        in.put("InputPeriodDivCode", "M");
        in.put("InputDate1", startDate);
        in.put("InputDate2", endDate);

        Map<String, Object> body = Map.of("In", in);

        WebClient client = WebClient.builder()
                .baseUrl(DB_BASE_URL)
                .build();

        DbRestMonthlyCandleResponse response = client.post()
                .uri(DB_MONTHLY_CHART_URI)
                .header("Content-Type", CONTENT_TYPE_HEADER_VALUE)
                .header("authorization", "Bearer " + dbAuthenticationManager.getDbAccessToken(groupId))
                .header("cont_yn", "N")
                .bodyValue(body)
                .retrieve()
                .bodyToMono(DbRestMonthlyCandleResponse.class)
                .block();

        return response != null ? response.getOut() : new ArrayList<>();
    }

}
