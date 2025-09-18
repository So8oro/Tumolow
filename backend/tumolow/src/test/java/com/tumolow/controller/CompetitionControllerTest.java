package com.tumolow.controller;

import static org.mockito.BDDMockito.given;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.tumolow.dto.response.competition.CompetitionResponse;
import com.tumolow.exception.CustomRuntimeException;
import com.tumolow.exception.ExceptionCode;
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

/**
 * 이 테스트는 웹 계층(컨트롤러)만 가볍게 올려서
 * GET /api/competitions 응답이 명세대로 나오는지 검증합니다.
 *
 * - @WebMvcTest: 컨트롤러 관련 빈만 로드하여 빠른 테스트가 가능합니다.
 * - @MockitoBean: 서비스 레이어를 목(Mock)으로 대체해 컨트롤러만 집중 검증합니다.
 * - @WithMockUser: 시큐리티를 통과시키기 위한 가짜 사용자 컨텍스트를 부여합니다.
 */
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
                // 요청/응답 전체 전문을 콘솔에 출력합니다. 디버깅에 유용합니다.
                .andDo(print())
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

    @Test
    @WithMockUser
    @DisplayName("단일 대회 조회: 200 OK, 단일 객체 반환")
    void getCompetitionById_ShouldReturnOkWithSingleObject() throws Exception {
        CompetitionResponse item = CompetitionResponse.builder()
                .competitionId(12345L)
                .startTime(1649519654379L)
                .endTime(1649819654379L)
                .name("모투대잔치")
                .description("제 2회 대회")
                .build();

        given(competitionService.getCompetitionById(12345L)).willReturn(item);

        mockMvc.perform(get(API_ENDPOINT + "/{competitionId}", 12345L)
                        .with(csrf())
                        .accept(MediaType.APPLICATION_JSON)
                        .contentType(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(content().contentType("application/json;charset=UTF-8"))
                .andExpect(jsonPath("$.competitionId").value(12345))
                .andExpect(jsonPath("$.startTime").value(1649519654379L))
                .andExpect(jsonPath("$.endTime").value(1649819654379L))
                .andExpect(jsonPath("$.name").value("모투대잔치"))
                .andExpect(jsonPath("$.description").value("제 2회 대회"));
    }

    @Test
    @WithMockUser
    @DisplayName("단일 대회 조회: 존재하지 않으면 404 Not Found")
    void getCompetitionById_NotFound_ShouldReturn404() throws Exception {
        given(competitionService.getCompetitionById(999L))
                .willThrow(new CustomRuntimeException(ExceptionCode.COMPETITION_NOT_FOUND));

        mockMvc.perform(get(API_ENDPOINT + "/{competitionId}", 999L)
                        .with(csrf())
                        .accept(MediaType.APPLICATION_JSON)
                        .contentType(MediaType.APPLICATION_JSON))
                .andDo(print())
                .andExpect(status().isNotFound());
    }
}


