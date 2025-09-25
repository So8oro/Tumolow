package com.tumolow.controller;

import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import com.tumolow.security.CustomUserDetails;
import java.util.List;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.tumolow.controller.my.MyStockRecentController;
import com.tumolow.dto.StockInfo;
import com.tumolow.service.StockInfoService;
import java.util.Optional;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

/**
 * 웹 계층 슬라이스 테스트: MyStockRecentController
 */
@WebMvcTest(MyStockRecentController.class)
@ActiveProfiles("test")
class MyStockRecentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private StockInfoService stockInfoService;

    private CustomUserDetails principal(long userId) {
        return new CustomUserDetails(userId, "sub", false, List.of());
    }

    @Test
    @DisplayName("GET /api/my/stockrecent: 쿠키에 따라 Out 배열 반환")
    void getRecentStocks_ShouldReturnOutArray() throws Exception {
        // Given
        Cookie cookie = new Cookie("recentStock", "[\"005930\",\"096530\"]");

        given(stockInfoService.getStockInfo("005930")).willReturn(Optional.of(
                StockInfo.builder().stockCode("005930").price(60100L).change(-900L).changeRate(-1.48).build()
        ));
        given(stockInfoService.getStockInfo("096530")).willReturn(Optional.of(
                StockInfo.builder().stockCode("096530").price(2850L).change(50L).changeRate(1.78).build()
        ));

        // When & Then
        mockMvc.perform(get("/api/my/stockrecent")
                        .with(user(principal(1L)))
                        .accept(MediaType.APPLICATION_JSON)
                        .cookie(cookie))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.Out[0].stockCode").value("005930"))
                .andExpect(jsonPath("$.Out[0].price").value(60100))
                .andExpect(jsonPath("$.Out[0].change").value(-900))
                .andExpect(jsonPath("$.Out[0].changeRate").value(-1.48))
                .andExpect(jsonPath("$.Out[1].stockCode").value("096530"))
                .andExpect(jsonPath("$.Out[1].price").value(2850))
                .andExpect(jsonPath("$.Out[1].change").value(50))
                .andExpect(jsonPath("$.Out[1].changeRate").value(1.78));
    }

    @Test
    @DisplayName("GET /api/my/stockrecent: 쿠키 없음이면 빈 Out")
    void getRecentStocks_NoCookie_ShouldReturnEmpty() throws Exception {
        mockMvc.perform(get("/api/my/stockrecent")
                        .with(user(principal(1L)))
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.Out").isArray())
                .andExpect(jsonPath("$.Out").isEmpty());

        verifyNoInteractions(stockInfoService);
    }

    @Test
    @DisplayName("GET /api/my/stockrecent: 잘못된 JSON 쿠키면 빈 Out")
    void getRecentStocks_InvalidCookie_ShouldReturnEmpty() throws Exception {
        Cookie cookie = new Cookie("recentStock", "invalid_json");

        mockMvc.perform(get("/api/my/stockrecent")
                        .with(user(principal(1L)))
                        .accept(MediaType.APPLICATION_JSON)
                        .cookie(cookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.Out").isArray())
                .andExpect(jsonPath("$.Out").isEmpty());

        verifyNoInteractions(stockInfoService);
    }

    @Test
    @DisplayName("GET /api/my/stockrecent: 작은따옴표 JSON도 파싱")
    void getRecentStocks_SingleQuotedJson_ShouldParse() throws Exception {
        // Given: 작은따옴표 문자열 JSON
        Cookie cookie = new Cookie("recentStock", "['005930','096530']");

        given(stockInfoService.getStockInfo("005930")).willReturn(Optional.of(
                StockInfo.builder().stockCode("005930").price(60100L).change(-900L).changeRate(-1.48).build()
        ));
        given(stockInfoService.getStockInfo("096530")).willReturn(Optional.of(
                StockInfo.builder().stockCode("096530").price(2850L).change(50L).changeRate(1.78).build()
        ));

        mockMvc.perform(get("/api/my/stockrecent")
                        .with(user(principal(1L)))
                        .accept(MediaType.APPLICATION_JSON)
                        .cookie(cookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.Out").isArray())
                .andExpect(jsonPath("$.Out[0].stockCode").value("005930"))
                .andExpect(jsonPath("$.Out[1].stockCode").value("096530"));
    }

    @Test
    @DisplayName("GET /api/my/stockrecent: 중복 제거 및 순서 보존")
    void getRecentStocks_Duplicates_ShouldDeduplicateAndPreserveOrder() throws Exception {
        // Given: 중복 포함
        Cookie cookie = new Cookie("recentStock", "[\"005930\",\"096530\",\"005930\"]");

        given(stockInfoService.getStockInfo("005930")).willReturn(Optional.of(
                StockInfo.builder().stockCode("005930").price(60100L).change(-900L).changeRate(-1.48).build()
        ));
        given(stockInfoService.getStockInfo("096530")).willReturn(Optional.of(
                StockInfo.builder().stockCode("096530").price(2850L).change(50L).changeRate(1.78).build()
        ));

        mockMvc.perform(get("/api/my/stockrecent")
                        .with(user(principal(1L)))
                        .accept(MediaType.APPLICATION_JSON)
                        .cookie(cookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.Out.length()").value(2))
                .andExpect(jsonPath("$.Out[0].stockCode").value("005930"))
                .andExpect(jsonPath("$.Out[1].stockCode").value("096530"));
    }

    @Test
    @DisplayName("GET /api/my/stockrecent: URL 인코딩된 쿠키 값도 파싱")
    void getRecentStocks_UrlEncodedCookie_ShouldDecodeAndParse() throws Exception {
        // Given: 브라우저에서 전송되는 퍼센트 인코딩 형태의 쿠키 값
        String encoded = "[%22034220%22%2C%22003670%22]"; // ["034220","003670"]
        Cookie cookie = new Cookie("recentStock", encoded);

        given(stockInfoService.getStockInfo("034220")).willReturn(Optional.of(
                StockInfo.builder().stockCode("034220").price(1000L).change(10L).changeRate(1.0).build()
        ));
        given(stockInfoService.getStockInfo("003670")).willReturn(Optional.of(
                StockInfo.builder().stockCode("003670").price(2000L).change(-20L).changeRate(-1.0).build()
        ));

        // When & Then
        mockMvc.perform(get("/api/my/stockrecent")
                        .with(user(principal(1L)))
                        .accept(MediaType.APPLICATION_JSON)
                        .cookie(cookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.Out").isArray())
                .andExpect(jsonPath("$.Out[0].stockCode").value("034220"))
                .andExpect(jsonPath("$.Out[1].stockCode").value("003670"));
    }
}


