package com.tumolow.controller;

import static org.mockito.BDDMockito.given;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tumolow.controller.my.MyWatchlistController;
import com.tumolow.dto.request.mywatchlist.WatchlistStockRequest;
import com.tumolow.dto.response.mywatchlist.MyWatchlistOutResponse;
import com.tumolow.dto.response.mywatchlist.WatchlistEntry;
import com.tumolow.dto.response.mywatchlist.WatchlistStockResponse;
import com.tumolow.security.CustomUserDetails;
import com.tumolow.service.mywatchlist.MyWatchlistService;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

/**
 * 웹 계층 슬라이스 테스트: MyWatchlistController
 */
@WebMvcTest(MyWatchlistController.class)
@ActiveProfiles("test")
class MyWatchlistControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private MyWatchlistService myWatchlistService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private CustomUserDetails principal(long userId) {
        return new CustomUserDetails(userId, "sub", false, List.of());
    }

    @Test
    @DisplayName("GET /api/my/watchlist: Out 배열로 반환")
    void getMyWatchlist_ShouldReturnOutArray() throws Exception {
        MyWatchlistOutResponse out = new MyWatchlistOutResponse(List.of(
                new WatchlistEntry("005930", 60100L, -900L, -1.48),
                new WatchlistEntry("096530", 2850L, 50L, 1.78)
        ));
        given(myWatchlistService.getMyWatchlist(1L)).willReturn(out);

        mockMvc.perform(get("/api/my/watchlist")
                        .with(user(principal(1L)))
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.Out[0].stockCode").value("005930"))
                .andExpect(jsonPath("$.Out[0].presentPrice").value(60100))
                .andExpect(jsonPath("$.Out[1].changeRate").value(1.78));
    }

    @Test
    @DisplayName("POST /api/my/watchlist: 요청/응답 stockCode 일치")
    void addToWatchlist_ShouldReturnEcho() throws Exception {
        given(myWatchlistService.addToWatchlist(any(), anyString())).willReturn(new WatchlistStockResponse("000610"));
        String body = objectMapper.writeValueAsString(new WatchlistStockRequest("000610"));

        mockMvc.perform(post("/api/my/watchlist")
                        .with(user(principal(1L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stockCode").value("000610"));
    }

    @Test
    @DisplayName("DELETE /api/my/watchlist: 요청/응답 stockCode 일치")
    void removeFromWatchlist_ShouldReturnEcho() throws Exception {
        given(myWatchlistService.removeFromWatchlist(any(), anyString())).willReturn(new WatchlistStockResponse("000610"));
        String body = objectMapper.writeValueAsString(new WatchlistStockRequest("000610"));

        mockMvc.perform(delete("/api/my/watchlist")
                        .with(user(principal(1L)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stockCode").value("000610"));
    }
}


