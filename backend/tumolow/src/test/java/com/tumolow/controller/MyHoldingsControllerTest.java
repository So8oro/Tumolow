package com.tumolow.controller;

import static org.mockito.BDDMockito.given;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.tumolow.controller.my.MyHoldingsController;
import com.tumolow.dto.response.my.MyHoldingsItem;
import com.tumolow.dto.response.my.MyHoldingsOutResponse;
import com.tumolow.security.CustomUserDetails;
import com.tumolow.service.myholdings.MyHoldingsService;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

/**
 * 웹 계층 슬라이스 테스트: MyHoldingsController
 */
@WebMvcTest(MyHoldingsController.class)
@ActiveProfiles("test")
class MyHoldingsControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private MyHoldingsService myHoldingsService;

    private CustomUserDetails principal(long userId) {
        return new CustomUserDetails(userId, "sub", false, List.of());
    }

    @Test
    @DisplayName("GET /api/my/holdings: Out 배열로 반환")
    void getHoldings_ShouldReturnOutArray() throws Exception {
        given(myHoldingsService.getHoldings(1L)).willReturn(new MyHoldingsOutResponse(List.of(
                new MyHoldingsItem("005930", 60100L, 60000L, 50L),
                new MyHoldingsItem("096530", 2850L, 60000L, 100L)
        )));

        mockMvc.perform(get("/api/my/holdings")
                        .with(user(principal(1L)))
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.Out[0].stockCode").value("005930"))
                .andExpect(jsonPath("$.Out[0].price").value(60100))
                .andExpect(jsonPath("$.Out[0].avgPrice").value(60000))
                .andExpect(jsonPath("$.Out[0].qty").value(50))
                .andExpect(jsonPath("$.Out[1].stockCode").value("096530"))
                .andExpect(jsonPath("$.Out[1].price").value(2850))
                .andExpect(jsonPath("$.Out[1].avgPrice").value(60000))
                .andExpect(jsonPath("$.Out[1].qty").value(100));
    }

    @Test
    @DisplayName("GET /api/my/holdings: 보유 없음이면 빈 Out")
    void getHoldings_Empty_ShouldReturnEmpty() throws Exception {
        given(myHoldingsService.getHoldings(2L)).willReturn(new MyHoldingsOutResponse(List.of()));

        mockMvc.perform(get("/api/my/holdings")
                        .with(user(principal(2L)))
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.Out").isArray())
                .andExpect(jsonPath("$.Out").isEmpty());
    }
}


