package com.tumolow.dto.response.my;

import java.util.List;

/**
 * MyStockRecentOutResponse
 *
 * - /api/my/stockrecent 응답 전용 DTO입니다.
 * - 최상위 키 이름을 Out으로 맞추며, 항목 모델은 MyStockRecentItem을 사용합니다.
 */
public record MyStockRecentOutResponse(List<MyStockRecentItem> Out) {}


