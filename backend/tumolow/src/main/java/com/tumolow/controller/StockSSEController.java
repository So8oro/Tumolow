package com.tumolow.controller;

import com.tumolow.annotation.LoginUser;
import com.tumolow.enums.StockDataType;
import com.tumolow.service.StockSSEService;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/sse")
public class StockSSEController {

    private final StockSSEService stockSSEService;

    public StockSSEController(StockSSEService stockSSEServiceImpl) {
        this.stockSSEService = stockSSEServiceImpl;
    }

    @GetMapping(value = "/stocks/{stockCode}/executions", produces = "text/event-stream")
    public SseEmitter subscribeExecutions(
            @LoginUser Long userId,
            @PathVariable String stockCode
    ) {
        return stockSSEService.subscribeStockInfo(userId, stockCode, StockDataType.EXECUTIONS);
    }

    @GetMapping(value = "/stocks/{stockCode}/quotes", produces = "text/event-stream")
    public SseEmitter subscribeQuotes(
            @LoginUser Long userId,
            @PathVariable String stockCode
    ) {
        return stockSSEService.subscribeStockInfo(userId, stockCode, StockDataType.QUOTES);
    }

    @GetMapping(value = "/user/trades", produces = "text/event-stream")
    public SseEmitter subscribeTrade(
            @LoginUser Long userId
    ) {
        return stockSSEService.subscribeTrade(userId);
    }

}
