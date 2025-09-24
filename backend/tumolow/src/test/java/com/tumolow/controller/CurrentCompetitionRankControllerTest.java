package com.tumolow.controller;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.tumolow.controller.competition.CurrentCompetitionRankController;
import com.tumolow.dto.response.competition.CurrentRankOutResponse;
import com.tumolow.dto.response.competition.MyRankResponse;
import com.tumolow.dto.response.competition.RankEntryResponse;
import com.tumolow.security.CustomUserDetails;
import com.tumolow.service.competition.CurrentCompetitionRankService;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Import;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(CurrentCompetitionRankController.class)
@ActiveProfiles("test")
@Import({com.tumolow.config.TestSecurityConfig.class,
        com.tumolow.config.WebConfig.class,
        com.tumolow.config.resolver.LoginUserArgumentResolver.class})
class CurrentCompetitionRankControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private CurrentCompetitionRankService currentCompetitionRankService;

    private CustomUserDetails principal(long userId) {
        return new CustomUserDetails(userId, "sub", false, List.of());
    }

    @Test
    @DisplayName("GET /api/competitions/current/rank: Out/my/baseTime 매핑")
    void getCurrentRank_ShouldReturnPayload() throws Exception {
        var out = new CurrentRankOutResponse(
                List.of(new RankEntryResponse(1, 1001L, "u1", 15750000L, 25.75)),
                new MyRankResponse(15, 10500000L, 5.25),
                1649519654379L
        );
        org.mockito.BDDMockito.given(currentCompetitionRankService.getCurrentRank(1L)).willReturn(out);

        mockMvc.perform(get("/api/competitions/current/rank")
                        .with(user(principal(1L)))
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.Out[0].rank").value(1))
                .andExpect(jsonPath("$.my.rank").value(15))
                .andExpect(jsonPath("$.baseTime").value(1649519654379L));
    }

    @Test
    @DisplayName("GET /api/competitions/current/rank: 비로그인 시 my=null로 응답")
    void getCurrentRank_Unauthenticated_ShouldReturnMyNull() throws Exception {
        var out = new CurrentRankOutResponse(
                List.of(new RankEntryResponse(1, 1001L, "u1", 15750000L, 25.75)),
                null,
                1649519654379L
        );
        org.mockito.BDDMockito.given(currentCompetitionRankService.getCurrentRank(null)).willReturn(out);

        mockMvc.perform(get("/api/competitions/current/rank")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.Out[0].rank").value(1))
                .andExpect(jsonPath("$.my").doesNotExist())
                .andExpect(jsonPath("$.baseTime").value(1649519654379L));
    }
}


