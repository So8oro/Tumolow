package com.tumolow.controller;

import com.tumolow.config.resolver.LoginUserArgumentResolver;
import com.tumolow.enums.StockDataType;
import com.tumolow.service.StockSSEService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.core.MethodParameter;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.ModelAndViewContainer;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = StockSSEController.class, excludeAutoConfiguration = {org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration.class})
@Import(LoginUserArgumentResolver.class)
public class StockSSEControllerTest {

    private static final String API_ENDPOINT = "/sse/stocks";

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private StockSSEService stockSSEService;

    @MockBean
    private LoginUserArgumentResolver loginUserArgumentResolver;

    @BeforeEach
    void setUp() throws Exception {
        // LoginUserArgumentResolver Mock 설정
        when(loginUserArgumentResolver.supportsParameter(any(MethodParameter.class))).thenReturn(true);
        when(loginUserArgumentResolver.resolveArgument(
                any(MethodParameter.class),
                any(ModelAndViewContainer.class),
                any(NativeWebRequest.class),
                any(WebDataBinderFactory.class)
        )).thenReturn(1L); // 테스트용 userId
    }

    @Test
    @DisplayName("개별 종목 체결가 조회: 체결가 조회를 요청하면 SSE에 구독하여 SseEmitter 정보를 반환받는다.")
    void subscribeStockExecution_ShouldReturnSseEmitter() throws Exception {
        // Given
        String stockCode = "005930"; // 삼성전자
        SseEmitter mockEmitter = new SseEmitter();
        StockDataType type = StockDataType.EXECUTIONS;

        // Mock 설정: stockSSEService.subscribe() 호출 시 mockEmitter 반환
        when(stockSSEService.subscribeStockInfo(eq(1L), eq(stockCode), eq(type)))
                .thenReturn(mockEmitter);

        // When & Then
        mockMvc.perform(MockMvcRequestBuilders.get(API_ENDPOINT + "/" + stockCode + "/executions")
                        .accept(MediaType.TEXT_EVENT_STREAM))
                .andExpect(status().isOk());

        // Service 메서드가 올바른 파라미터로 호출되었는지 검증
        verify(stockSSEService).subscribeStockInfo(1L, stockCode, type);
    }

    @Test
    @DisplayName("개별 종목 호가 조회: 호가 조회를 요청하면 SSE에 구독하여 SseEmitter 정보를 반환받는다.")
    void subscribeStockQuote_ShouldReturnSseEmitter() throws Exception {
        // Given
        String stockCode = "005930"; // 삼성전자
        SseEmitter mockEmitter = new SseEmitter();
        StockDataType type = StockDataType.QUOTES;

        // Mock 설정: stockSSEService.subscribe() 호출 시 mockEmitter 반환
        when(stockSSEService.subscribeStockInfo(eq(1L), eq(stockCode), eq(type)))
                .thenReturn(mockEmitter);

        // When & Then
        mockMvc.perform(MockMvcRequestBuilders.get(API_ENDPOINT + "/" + stockCode + "/quotes")
                        .accept(MediaType.TEXT_EVENT_STREAM))
                .andExpect(status().isOk());

        // Service 메서드가 올바른 파라미터로 호출되었는지 검증
        verify(stockSSEService).subscribeStockInfo(1L, stockCode, type);
    }

    @Test
    @DisplayName("사용자 거래 구독: 거래 이벤트 구독을 요청하면 SSE에 구독하여 SseEmitter 정보를 반환받는다.")
    void subscribeTrade_ShouldReturnSseEmitter() throws Exception {
        // Given
        SseEmitter mockEmitter = new SseEmitter();

        // Mock 설정: stockSSEService.subscribeTrade() 호출 시 mockEmitter 반환
        when(stockSSEService.subscribeTrade(eq(1L)))
                .thenReturn(mockEmitter);

        // When & Then
        mockMvc.perform(MockMvcRequestBuilders.get("/sse/stocks/user/trades")
                        .accept(MediaType.TEXT_EVENT_STREAM))
                .andExpect(status().isOk());

        // Service 메서드가 올바른 파라미터로 호출되었는지 검증
        verify(stockSSEService).subscribeTrade(1L);
    }

}
