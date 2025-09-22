package com.tumolow.controller;

import static org.mockito.BDDMockito.given;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.tumolow.controller.my.MyCashController;
import com.tumolow.security.CustomUserDetails;
import com.tumolow.service.cashbalance.CashBalanceService;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

/**
 * 웹 계층 슬라이스 테스트: 내 예수금 조회 컨트롤러 검증
 * - @WebMvcTest: 컨트롤러 관련 빈만 로드하여 가볍게 테스트합니다.
 * - @MockitoBean: 서비스 레이어는 Mock으로 대체합니다.
 * - @WithMockUser: 시큐리티를 통과시키기 위한 가짜 사용자 컨텍스트를 제공합니다.
 */
@WebMvcTest(MyCashController.class)
class MyCashControllerTest {

    private static final String API_ENDPOINT = "/api/my/cashBalance";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private CashBalanceService cashBalanceService;

    @Test
    @DisplayName("내 예수금 조회: 200 OK 및 cashBalance 값 검증")
    void getCashBalance_ShouldReturnOkWithCashBalanceField() throws Exception {
        // given: 서비스 모킹 및 사용자 컨텍스트(CustomUserDetails) 구성
        long userId = 1L;
        long expected = 2147483648L;
        given(cashBalanceService.getCashBalance(userId)).willReturn(expected);

        CustomUserDetails principal = new CustomUserDetails(
                userId,
                "user-sub",
                false,
                List.of() // 권한은 테스트에 영향 없음
        );

        // when & then
        mockMvc.perform(get(API_ENDPOINT)
                        .with(user(principal))
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cashBalance").value(2147483648L));
    }
}


