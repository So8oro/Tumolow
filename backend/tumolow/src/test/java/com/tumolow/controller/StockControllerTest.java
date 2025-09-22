package com.tumolow.controller;

import com.tumolow.dto.StockInfo;
import com.tumolow.dto.response.RankingResponse;
import com.tumolow.exception.stock.StockException;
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

import java.util.List;
import java.util.Optional;

import static org.mockito.Mockito.when;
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
    private static final String VALID_STOCKCODE3 = "035250";
    private static final String INVALID_STOCKCODE = "invalid";

    private static final long BASETIME = 1609459200000L;

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private RankingService rankingService;

    @MockBean
    private StockInfoService stockInfoService;


    StockInfo stockInfo1;
    StockInfo stockInfo2;
    StockInfo stockInfo3;

    private RankingResponse rankingResponse;

    @BeforeEach
    void setup() {
        stockInfo1 = StockInfo.builder().stockCode(VALID_STOCKCODE1)
                .price(11000L)
                .high(11500L)
                .low(10500L)
                .open(10800L)
                .standard(10000L)
                .change(1000L)
                .changeRate(10.0)
                .volume(30000L)
                .amount(100L).baseTime(BASETIME).build();

        stockInfo2 = StockInfo.builder()
                .stockCode(VALID_STOCKCODE2)
                .price(8500L)
                .high(8800L)
                .low(8200L)
                .open(8300L)
                .standard(8000L)
                .change(500L)
                .changeRate(6.25)
                .volume(20000L)
                .amount(300_000L)
                .baseTime(BASETIME)
                .build();

        stockInfo3 = StockInfo.builder()
                .stockCode(VALID_STOCKCODE3)
                .price(15000L)
                .high(15300L)
                .low(14500L)
                .open(14800L)
                .standard(14000L)
                .change(1000L)
                .changeRate(7.14)
                .volume(10000L)
                .amount(200L)
                .baseTime(BASETIME)
                .build();

        rankingResponse = RankingResponse.builder()
                .baseTime(BASETIME)
                .criteria(new RankingResponse.Criteria(null))
                .build();

    }

    @Test
    @WithMockUser
    @DisplayName("개별 종목 최종 체결가 조회: 200 OK, 주식 코드로 조회한 주식 정보들을 반환합니다.")
    void getStockInfoFindByStockCode_ShouldReturnStockInfo() throws Exception {
        // Givenn
        Mockito.when(stockInfoService.getStockInfo(stockInfo1.getStockCode()))
                .thenReturn(Optional.of(stockInfo1));

        // When & Then
        mockMvc.perform(get(API_ENDPOINT + "/" + VALID_STOCKCODE1 + LATEST_PATH)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().is2xxSuccessful())
                .andExpect(jsonPath("$.stockCode").value(stockInfo1.getStockCode()))
                .andExpect(jsonPath("$.price").value(stockInfo1.getPrice()))
                .andExpect(jsonPath("$.standard").value(stockInfo1.getStandard()))
                .andExpect(jsonPath("$.change").value(stockInfo1.getChange()))
                .andExpect(jsonPath("$.changeRate").value(stockInfo1.getChangeRate()));
    }


    @Test
    @WithMockUser
    @DisplayName("개별 종목 최종 체결가 조회: 404 NotFound, 잘못된 주식 코드로 요청하면  Http 상태코드 404를 반환합니다.")
    void getStockInfoWithWrongStockCode_ShouldReturn404() throws Exception {
        // Givenn
        Mockito.when(stockInfoService.getStockInfo(INVALID_STOCKCODE))
                .thenReturn(Optional.empty());

        // When & Then
        mockMvc.perform(get(API_ENDPOINT + "/" + INVALID_STOCKCODE + LATEST_PATH)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().is4xxClientError());
    }

    @Test
    @WithMockUser
    @DisplayName("전체현재가조회: 200 OK, 거래대금 순으로 내림차순 정렬 주식 정보들을 반환합니다.")
    void getStockListSortByAmount_ShouldReturnStockInfoListSortedByAmount() throws Exception {
        // Givenn
        String queryValue = "amount";
        // 거래대금 순: stockInfo2(300000) > stockInfo3(200) > stockInfo1(100)
        List<StockInfo> list = List.of(stockInfo2, stockInfo3, stockInfo1);
        Mockito.when(rankingService.getStockRanking(queryValue)).thenReturn(list);
        Mockito.when(rankingService.getBaseTime()).thenReturn(BASETIME);

        rankingResponse.getCriteria().setRanking(queryValue);
        rankingResponse.setCount(list.size());
        rankingResponse.setOut(list);

        // When
        rankingResponse.setOut(rankingService.getStockRanking(queryValue));

        // Then
        mockMvc.perform(get(API_ENDPOINT + RANKING_PATH + "?" + RANKING_QUERY_KEY + "=" + queryValue)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.baseTime").value(BASETIME))
                .andExpect(jsonPath("$.criteria.ranking").value(queryValue))
                .andExpect(jsonPath("$.count").value(list.size()))
                .andExpect(jsonPath("$.Out[0].stockCode").value(stockInfo2.getStockCode()))
                .andExpect(jsonPath("$.Out[1].stockCode").value(stockInfo3.getStockCode()))
                .andExpect(jsonPath("$.Out[2].stockCode").value(stockInfo1.getStockCode()));
    }

    @Test
    @WithMockUser
    @DisplayName("전체현재가조회: 200 OK, 거래량 순으로 내림차순 정렬 주식 정보들을 반환합니다.")
    void getStockListSortByVolume_ShouldReturnStockInfoListSortedByVolume() throws Exception {
        // Givenn
        String queryValue = "volume";
        // 거래량 순: stockInfo1(30000) > stockInfo2(20000) > stockInfo3(10000)
        List<StockInfo> list = List.of(stockInfo1, stockInfo2, stockInfo3);
        Mockito.when(rankingService.getStockRanking(queryValue)).thenReturn(list);
        Mockito.when(rankingService.getBaseTime()).thenReturn(BASETIME);

        rankingResponse.getCriteria().setRanking(queryValue);
        rankingResponse.setCount(list.size());
        rankingResponse.setOut(list);

        // When & Then
        mockMvc.perform(get(API_ENDPOINT + RANKING_PATH + "?" + RANKING_QUERY_KEY + "=" + queryValue)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.baseTime").value(BASETIME))
                .andExpect(jsonPath("$.criteria.ranking").value(queryValue))
                .andExpect(jsonPath("$.count").value(list.size()))
                .andExpect(jsonPath("$.Out[0].stockCode").value(stockInfo1.getStockCode()))
                .andExpect(jsonPath("$.Out[1].stockCode").value(stockInfo2.getStockCode()))
                .andExpect(jsonPath("$.Out[2].stockCode").value(stockInfo3.getStockCode()));
    }

    @Test
    @WithMockUser
    @DisplayName("전체현재가조회: 200 OK, 상승률 순으로 내림차순 정렬 주식 정보들을 반환합니다.")
    void getStockListSortByGainers_ShouldReturnStockInfoListSortedByChange() throws Exception {
        // Given
        String queryValue = "gainers";
        // 상승률 순: stockInfo1(10.0%) > stockInfo3(7.14%) > stockInfo2(6.25%)
        List<StockInfo> list = List.of(stockInfo1, stockInfo3, stockInfo2);
        Mockito.when(rankingService.getStockRanking(queryValue)).thenReturn(list);
        Mockito.when(rankingService.getBaseTime()).thenReturn(BASETIME);

        rankingResponse.getCriteria().setRanking(queryValue);
        rankingResponse.setCount(list.size());
        rankingResponse.setOut(list);


        // When & Then
        mockMvc.perform(get(API_ENDPOINT + RANKING_PATH + "?" + RANKING_QUERY_KEY + "=" + queryValue)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.baseTime").value(BASETIME))
                .andExpect(jsonPath("$.criteria.ranking").value(queryValue))
                .andExpect(jsonPath("$.count").value(list.size()))
                .andExpect(jsonPath("$.Out[0].stockCode").value(stockInfo1.getStockCode()))
                .andExpect(jsonPath("$.Out[1].stockCode").value(stockInfo3.getStockCode()))
                .andExpect(jsonPath("$.Out[2].stockCode").value(stockInfo2.getStockCode()));
    }

    @Test
    @WithMockUser
    @DisplayName("전체현재가조회: 200 OK, 하락률 순으로 내림차순 정렬 한 주식 정보들을 반환합니다.")
    void getStockListSortByLosers_ShouldReturnStockInfoListSortedByChangeOrderByDescending() throws Exception {
        // Given
        String queryValue = "losers";
        // 하락률(낮은 상승률) 순: stockInfo2(6.25%) > stockInfo3(7.14%) > stockInfo1(10.0%)
        List<StockInfo> list = List.of(stockInfo2, stockInfo3, stockInfo1);
        Mockito.when(rankingService.getStockRanking(queryValue)).thenReturn(list);
        Mockito.when(rankingService.getBaseTime()).thenReturn(BASETIME);

        rankingResponse.getCriteria().setRanking(queryValue);
        rankingResponse.setCount(list.size());
        rankingResponse.setOut(list);


        // When & Then
        mockMvc.perform(get(API_ENDPOINT + RANKING_PATH + "?" + RANKING_QUERY_KEY + "=" + queryValue)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.baseTime").value(BASETIME))
                .andExpect(jsonPath("$.criteria.ranking").value(queryValue))
                .andExpect(jsonPath("$.count").value(list.size()))
                .andExpect(jsonPath("$.Out[0].stockCode").value(stockInfo2.getStockCode()))
                .andExpect(jsonPath("$.Out[1].stockCode").value(stockInfo3.getStockCode()))
                .andExpect(jsonPath("$.Out[2].stockCode").value(stockInfo1.getStockCode()));
    }

    @Test
    @WithMockUser
    @DisplayName("전체현재가조회: 404 NotFound, 잘못된 퀴리 파라미터로 요청하면  Http 상태코드 404를 반환합니다.")
    void getStockListWithWrongQueryString_ShouldReturn404() throws Exception {
        // Given
        String queryValue = "invalid";
        when(rankingService.getStockRanking(queryValue))
                .thenThrow(StockException.stockRankingQueryNotFound());

        // When & Then
        mockMvc.perform(get(API_ENDPOINT + RANKING_PATH + "?" + RANKING_QUERY_KEY + "=" + queryValue)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().is4xxClientError());
    }

}

