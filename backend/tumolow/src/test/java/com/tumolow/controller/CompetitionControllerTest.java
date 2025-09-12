package com.tumolow.controller;

import static org.mockito.BDDMockito.given;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.tumolow.dto.response.competition.CompetitionResponse;
import com.tumolow.service.competition.CompetitionService;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(CompetitionController.class)
class CompetitionControllerTest {

    private static final String API_ENDPOINT = "/api/competitions";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private CompetitionService competitionService;

    @Test
    @WithMockUser
    @DisplayName("대회 목록 조회: 200 OK, Out 배열과 필드 타입 확인")
    void getCompetitions_ShouldReturnOkWithOutArray() throws Exception {
        // given: 서비스가 반환할 더미 데이터 준비
        CompetitionResponse item1 = CompetitionResponse.builder()
                .competitionId(12345L)
                .startTime(1649515654379L)
                .endTime(1649519654379L)
                .name("천하제일 모투대회")
                .description("제 1회 대회")
                .build();

        CompetitionResponse item2 = CompetitionResponse.builder()
                .competitionId(67890L)
                .startTime(1649529654379L)
                // endTime 누락 (null) -> JSON에서 키가 나타나지 않아야 함
                .name("모투대잔치")
                .description("제 2회 대회")
                .build();

        given(competitionService.getAllCompetitions()).willReturn(List.of(item1, item2));

        // when & then: GET 호출 후 응답 검증
        mockMvc.perform(get(API_ENDPOINT)
                        .with(csrf())
                        .accept(MediaType.APPLICATION_JSON)
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType("application/json;charset=UTF-8"))
                // 최상위 키 "Out" 존재 및 배열 길이
                .andExpect(jsonPath("$.Out").isArray())
                .andExpect(jsonPath("$.Out.length()").value(2))
                // 첫 번째 항목의 필드 타입/값 확인
                .andExpect(jsonPath("$.Out[0].competitionId").value(12345))
                .andExpect(jsonPath("$.Out[0].startTime").value(1649515654379L))
                .andExpect(jsonPath("$.Out[0].endTime").value(1649519654379L))
                .andExpect(jsonPath("$.Out[0].name").value("천하제일 모투대회"))
                .andExpect(jsonPath("$.Out[0].description").value("제 1회 대회"))
                // 두 번째 항목: endTime 키가 없어야 함
                .andExpect(jsonPath("$.Out[1].competitionId").value(67890))
                .andExpect(jsonPath("$.Out[1].startTime").value(1649529654379L))
                .andExpect(jsonPath("$.Out[1].endTime").doesNotExist())
                .andExpect(jsonPath("$.Out[1].name").value("모투대잔치"))
                .andExpect(jsonPath("$.Out[1].description").value("제 2회 대회"));
    }
}


