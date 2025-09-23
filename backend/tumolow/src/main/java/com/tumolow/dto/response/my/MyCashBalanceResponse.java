package com.tumolow.dto.response.my;

/**
 * MyCashBalanceResponse
 *
 * - /api/my/cashBalance 응답 전용 DTO입니다.
 * - 간결성을 위해 Java record를 사용합니다.
 */
public record MyCashBalanceResponse(long cashBalance) {}


