package com.tumolow.dto.response.competition;

import com.fasterxml.jackson.annotation.JsonProperty;
// JSON 직렬화 시 특정 키 이름을 강제로 사용하게 하는 애너테이션
import java.util.List;   // 여러 대회 항목 담을 리스트 타입
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CompetitionsOutResponse {

    @JsonProperty("Out")   // JSON 변환 시 "Out" 키 이름으로 사용하게 함
    private final List<CompetitionResponse> out;
}


