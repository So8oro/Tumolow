package com.tumolow.controller.my;

import com.tumolow.annotation.LoginUser;
import com.tumolow.dto.request.mywatchlist.WatchlistStockRequest;
import com.tumolow.dto.response.mywatchlist.MyWatchlistOutResponse;
import com.tumolow.dto.response.mywatchlist.WatchlistStockResponse;
import com.tumolow.service.mywatchlist.MyWatchlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * MyWatchlistController
 *
 * - "/api/my/watchlist" 하위의 관심 종목 API를 제공합니다.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(value = "/api/my/watchlist", produces = MediaType.APPLICATION_JSON_VALUE + "; charset=utf-8")
public class MyWatchlistController {

    private final MyWatchlistService myWatchlistService;

    /**
     * 관심 종목 목록 조회
     */
    @GetMapping
    public ResponseEntity<MyWatchlistOutResponse> getMyWatchlist(@LoginUser Long userId) {
        return ResponseEntity.ok(myWatchlistService.getMyWatchlist(userId));
    }

    /**
     * 관심 종목 추가(멱등)
     */
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<WatchlistStockResponse> addToWatchlist(
            @LoginUser Long userId,
            @RequestBody WatchlistStockRequest request
    ) {
        return ResponseEntity.ok(myWatchlistService.addToWatchlist(userId, request.stockCode()));
    }

    /**
     * 관심 종목 삭제(멱등)
     */
    @DeleteMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<WatchlistStockResponse> removeFromWatchlist(
            @LoginUser Long userId,
            @RequestBody WatchlistStockRequest request
    ) {
        return ResponseEntity.ok(myWatchlistService.removeFromWatchlist(userId, request.stockCode()));
    }
}


