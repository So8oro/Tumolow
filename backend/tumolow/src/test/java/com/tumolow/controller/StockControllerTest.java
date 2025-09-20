package com.tumolow.controller;

import com.tumolow.dto.StockInfo;
import com.tumolow.service.RankingService;
import com.tumolow.service.StockInfoService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Optional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(StockController.class)
public class StockControllerTest {

    private static final String API_ENDPOINT = "/api/stocks";

    private static final String RANKING_PATH = "/ranking";
    private static final String RANKING_QUERY_KEY = "sortBy";

    private static final String CANDLE_PATH = "/candle";
    private static final String CANDLE_QUERY_INTERVAL = "interval";
    private static final String CANDLE_QUERY_FROM = "from";
    private static final String CANDLE_QUERY_TO = "to";

    private static final String LATEST_PATH = "/latest";
    private static final String VALID_STOCKCODE1 = "005930";
    private static final String VALID_STOCKCODE2 = "003670";
    private static final String INVALID_STOCKCODE = "invalid";

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private RankingService rankingService;

    @MockBean
    private StockInfoService stockInfoService;

    @BeforeEach
    void setup() {

    }

    @Test
    @WithMockUser
    @DisplayName("개별 종목 최종 체결가 조회: 200 OK, 주식 코드로 조회한 주식 정보들을 반환합니다.")
    void getStockInfoFindByStockCode_ShouldReturnStockInfo() throws Exception {
        // Give
        StockInfo stockInfo = StockInfo.builder()
                .stockCode(VALID_STOCKCODE1)
                .price(11000L)
                .standard(10000L)
                .change(1000L)
                .changeRate(10.0)
                .build();

        Mockito.when(stockInfoService.getStockInfo(stockInfo.getStockCode()))
                .thenReturn(Optional.of(stockInfo));

        // When
        // Then
        mockMvc.perform(get(API_ENDPOINT + "/" + VALID_STOCKCODE1 + LATEST_PATH)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().is2xxSuccessful())
                .andExpect(jsonPath("$.stockCode").value(stockInfo.getStockCode()))
                .andExpect(jsonPath("$.price").value(stockInfo.getPrice()))
                .andExpect(jsonPath("$.standard").value(stockInfo.getStandard()))
                .andExpect(jsonPath("$.change").value(stockInfo.getChange()))
                .andExpect(jsonPath("$.changeRate").value(stockInfo.getChangeRate()))
        ;
    }


    @Test
    @WithMockUser
    @DisplayName("개별 종목 최종 체결가 조회: 404 NotFound, 잘못된 주식 코드로 요청하면  Http 상태코드 404를 반환합니다.")
    void getStockInfoWithWrongStockCode_ShouldReturn404() throws Exception {
        // Give
        Mockito.when(stockInfoService.getStockInfo(INVALID_STOCKCODE))
                .thenReturn(Optional.empty());
        // When
        // Then
        mockMvc.perform(get(API_ENDPOINT + "/" + INVALID_STOCKCODE + LATEST_PATH)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().is4xxClientError());
    }



}

