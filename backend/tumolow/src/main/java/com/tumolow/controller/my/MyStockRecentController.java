package com.tumolow.controller.my;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tumolow.dto.StockInfo;
import com.tumolow.dto.response.my.MyStockRecentItem;
import com.tumolow.dto.response.my.MyStockRecentOutResponse;
import com.tumolow.service.StockInfoService;
import java.net.URLDecoder;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * MyStockRecentController
 *
 * - "/api/my" 하위의 최근 본 종목 조회 엔드포인트를 전담합니다.
 * - 브라우저 쿠키 RECENT_STOCK_LIST_KEY 에 저장된 종목코드 배열(JSON 문자열)을 기반으로 조회합니다.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(value = "/api/my/stockrecent", produces = MediaType.APPLICATION_JSON_VALUE + "; charset=utf-8")
public class MyStockRecentController {

    private static final Logger log = LoggerFactory.getLogger(MyStockRecentController.class);
    private static final String RECENT_STOCK_LIST_COOKIE = "recentStock";

    private final StockInfoService stockInfoService;
    private final ObjectMapper objectMapper;

    /**
     * 최근 본 종목의 상세 정보를 조회합니다.
     *
     * 요청
     * - Cookie: RECENT_STOCK_LIST_KEY (JSON 문자열; 예: ["005930","004170"])
     *
     * 응답
     * - 최상위 키는 "Out" 입니다.
     * - 쿠키가 없거나 파싱할 수 없는 경우 빈 리스트를 반환합니다.
     * - 쿠키에 나열된 종목 순서를 보존합니다. (중복 코드는 최초 1회만 포함)
     */
    @GetMapping
    public ResponseEntity<MyStockRecentOutResponse> getRecentStocks(
            @CookieValue(value = RECENT_STOCK_LIST_COOKIE, required = false) String recentCookie
    ) {
        List<String> codes = parseStockCodes(recentCookie);
        if (codes.isEmpty()) {
            return ResponseEntity.ok(new MyStockRecentOutResponse(List.of()));
        }

        // 중복 제거하되, 최초 등장 순서를 유지
        Set<String> orderedUnique = new LinkedHashSet<>(codes);
        List<String> orderedCodes = new ArrayList<>(orderedUnique);

        // 관심종목 조회 로직과 동일하게 단건 조회(getStockInfo)로 매핑(순서 보존)
        List<MyStockRecentItem> out = new ArrayList<>();
        for (String code : orderedCodes) {
            Optional<StockInfo> siOpt = stockInfoService.getStockInfo(code);
            siOpt.ifPresent(si -> out.add(new MyStockRecentItem(
                    code,
                    si.getPrice(),
                    si.getChange(),
                    si.getChangeRate()
            )));
        }

        return ResponseEntity.ok(new MyStockRecentOutResponse(out));
    }

    private List<String> parseStockCodes(String cookieValue) {
        if (cookieValue == null || cookieValue.isBlank()) {
            return List.of();
        }
        try {
            // URL 디코딩 후(JSON 배열 문자열) 파싱 시도
            String decoded = URLDecoder.decode(cookieValue, "UTF-8");
            List<String> parsed = objectMapper.readValue(decoded, new TypeReference<List<String>>() {});
            return parsed != null ? parsed : List.of();
        } catch (Exception ex) {
            // 작은따옴표로 stringify된 경우를 대비해 대체 파싱 시도
            try {
                String decoded = URLDecoder.decode(cookieValue, "UTF-8");
                String normalized = decoded.replace('\'', '"');
                List<String> parsed = objectMapper.readValue(normalized, new TypeReference<List<String>>() {});
                return parsed != null ? parsed : List.of();
            } catch (Exception nested) {
                log.warn("Failed to parse '{}' cookie. value={}", RECENT_STOCK_LIST_COOKIE, cookieValue);
                return List.of();
            }
        }
    }

    // MyStockRecentItem으로 직접 매핑하므로 별도 변환 메서드는 생략
}


