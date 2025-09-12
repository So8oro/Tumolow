package com.tumolow.dto.response.competition;   // 이 파일의 논리적 위치

import com.fasterxml.jackson.annotation.JsonInclude;
// JSON 변환 시 옵션 제공하는 에너테이션 가져오기
import lombok.AllArgsConstructor;   // 모든 필드를 초기화하는 생성자 자동 생성
import lombok.Builder;   // 빌더 패턴 사용 가능하게 해주는 에너테이션
import lombok.Getter;   // 데이터 클래스 자동 생성

@Getter
@Builder
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)   // JSON 변환 시 null 값은 제외하는 옵션
public class CompetitionResponse {   // 대회 정보를 담는 클래스

    private Long competitionId;
    private Long startTime;
    private Long endTime;   // 대회 종료 시간. 진행 중이면 null
    private String name;
    private String description;
}


