package com.tumolow.dto.response.my;

import java.util.List;

/**
 * MyHoldingsOutResponse
 *
 * - GET /api/my/holdings 응답의 최상위 래퍼 DTO입니다.
 * - 명세에 따라 최상위 키를 Out으로 맞춥니다.
 */
public record MyHoldingsOutResponse(List<MyHoldingsItem> Out) {}


