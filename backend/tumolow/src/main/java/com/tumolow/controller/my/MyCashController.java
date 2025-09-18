package com.tumolow.controller.my;

import com.tumolow.annotation.LoginUser;
import com.tumolow.dto.response.my.MyCashBalanceResponse;
import com.tumolow.service.cashbalance.CashBalanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * MyCashController
 *
 * - "/api/my" 하위의 현금/예수금 관련 엔드포인트를 전담합니다.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(value = "/api/my", produces = MediaType.APPLICATION_JSON_VALUE + "; charset=utf-8")
public class MyCashController {

    private final CashBalanceService cashBalanceService;

    /**
     * 내 예수금 조회
     */
    @GetMapping("/cashBalance")
    public ResponseEntity<MyCashBalanceResponse> getCashBalance(@LoginUser Long userId) {
        long balance = cashBalanceService.getCashBalance(userId);
        return ResponseEntity.ok(new MyCashBalanceResponse(balance));
    }
}


