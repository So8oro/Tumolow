package com.tumolow.infrastructure;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tumolow.constants.StockSymbols;
import com.tumolow.dto.external.DbRestMultiPriceResponse;
import com.tumolow.dto.external.DbRestMultiPriceResponse.MultiPriceItem;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

@Component
@RequiredArgsConstructor
public class DbRestClient {
    private final String DB_MULTIPRICE_URL = "https://openapi.dbsec.co.kr:8443";
    private final String DB_MULTIPRICE_URI = "/api/v1/quote/kr-stock/inquiry/multiprice";
    private final String CONTENT_TYPE_HEADER_VALUE = "application/json; charset=utf-8";

    private final DbAuthenticationManager dbAuthenticationManager;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final List<String> symbols = new ArrayList<>(List.of("005930", "003780"));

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
                .baseUrl(DB_MULTIPRICE_URL)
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

}
