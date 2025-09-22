package com.tumolow.controller.my;

import com.tumolow.annotation.LoginUser;
import com.tumolow.dto.response.my.MyHoldingsOutResponse;
import com.tumolow.service.myholdings.MyHoldingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * MyHoldingsController
 *
 * - "/api/my" 하위의 보유 종목 조회 엔드포인트를 제공합니다.
 * - 현재가는 StockInfoService를 통해 조회하여 price로 매핑되며, 미존재 시 0으로 반환합니다.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(value = "/api/my", produces = MediaType.APPLICATION_JSON_VALUE + "; charset=utf-8")
public class MyHoldingsController {

    private final MyHoldingsService myHoldingsService;

    /**
     * 보유 종목 조회
     *
     * 응답
     * - 최상위 키는 "Out" 입니다.
     * - 각 항목은 stockCode, price(현재가), avgPrice(평단), qty(보유 수량)으로 구성됩니다.
     */
    @GetMapping("/holdings")
    public ResponseEntity<MyHoldingsOutResponse> getHoldings(@LoginUser Long userId) {
        return ResponseEntity.ok(myHoldingsService.getHoldings(userId));
    }
}


