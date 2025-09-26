// package com.tumolow.controller;

// import com.tumolow.enums.StockDataType;
// import com.tumolow.service.StockSSEService;
// import org.junit.jupiter.api.DisplayName;
// import org.junit.jupiter.api.Test;
// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
// import org.springframework.boot.test.mock.mockito.MockBean;
// import org.springframework.http.MediaType;
// import org.springframework.mock.web.MockHttpSession;
// import org.springframework.test.web.servlet.MockMvc;
// import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
// import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

// import static org.mockito.ArgumentMatchers.any;
// import static org.mockito.ArgumentMatchers.eq;
// import static org.mockito.Mockito.verify;
// import static org.mockito.Mockito.when;
// import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// @WebMvcTest(controllers = StockSSEController.class, excludeAutoConfiguration = {org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration.class})
// public class StockSSEControllerTest {

//     private static final String API_ENDPOINT = "/sse/stocks";

//     @Autowired
//     private MockMvc mockMvc;

//     @MockBean
//     private StockSSEService stockSSEService;


//     @Test
//     @DisplayName("개별 종목 체결가 조회: 체결가 조회를 요청하면 SSE에 구독하여 SseEmitter 정보를 반환받는다.")
//     void subscribeStockExecution_ShouldReturnSseEmitter() throws Exception {
//         // Given
//         String stockCode = "005930"; // 삼성전자
//         SseEmitter mockEmitter = new SseEmitter();
//         StockDataType type = StockDataType.EXECUTIONS;

//         // Mock 설정: stockSSEService.subscribe() 호출 시 mockEmitter 반환
//         MockHttpSession session = new MockHttpSession();
//         when(stockSSEService.subscribeStockInfo(eq(session.getId()), eq(stockCode), eq(type)))
//                 .thenReturn(mockEmitter);

//         // When & Then
//         mockMvc.perform(MockMvcRequestBuilders.get(API_ENDPOINT + "/" + stockCode + "/executions")
//                         .session(session)
//                         .accept(MediaType.TEXT_EVENT_STREAM))
//                 .andExpect(status().isOk());

//         // Service 메서드가 올바른 파라미터로 호출되었는지 검증
//         verify(stockSSEService).subscribeStockInfo(session.getId(), stockCode, type);
//     }

//     @Test
//     @DisplayName("개별 종목 호가 조회: 호가 조회를 요청하면 SSE에 구독하여 SseEmitter 정보를 반환받는다.")
//     void subscribeStockQuote_ShouldReturnSseEmitter() throws Exception {
//         // Given
//         String stockCode = "005930"; // 삼성전자
//         SseEmitter mockEmitter = new SseEmitter();
//         StockDataType type = StockDataType.QUOTES;

//         // Mock 설정: stockSSEService.subscribe() 호출 시 mockEmitter 반환
//         MockHttpSession session = new MockHttpSession();
//         when(stockSSEService.subscribeStockInfo(eq(session.getId()), eq(stockCode), eq(type)))
//                 .thenReturn(mockEmitter);

//         // When & Then
//         mockMvc.perform(MockMvcRequestBuilders.get(API_ENDPOINT + "/" + stockCode + "/quotes")
//                         .session(session)
//                         .accept(MediaType.TEXT_EVENT_STREAM))
//                 .andExpect(status().isOk());

//         // Service 메서드가 올바른 파라미터로 호출되었는지 검증
//         verify(stockSSEService).subscribeStockInfo(session.getId(), stockCode, type);
//     }

//     @Test
//     @DisplayName("사용자 거래 구독: 거래 이벤트 구독을 요청하면 SSE에 구독하여 SseEmitter 정보를 반환받는다.")
//     void subscribeTrade_ShouldReturnSseEmitter() throws Exception {
//         // Given
//         SseEmitter mockEmitter = new SseEmitter();

//         // Mock 설정: stockSSEService.subscribeTrade() 호출 시 mockEmitter 반환
//         when(stockSSEService.subscribeTrade(eq(1L)))
//                 .thenReturn(mockEmitter);

//         // When & Then
//         mockMvc.perform(MockMvcRequestBuilders.get("/sse/user/trades")
//                         .accept(MediaType.TEXT_EVENT_STREAM))
//                 .andExpect(status().isOk());

//         // Service 메서드가 올바른 파라미터로 호출되었는지 검증
//         verify(stockSSEService).subscribeTrade(1L);
//     }

// }
