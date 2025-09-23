package com.tumolow.controller;

import com.tumolow.dto.CandleApiResponse;
import com.tumolow.service.CandleDataService;
import java.util.concurrent.CompletableFuture;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Profile("!test")
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Slf4j
public class CandleDataController {

    private final CandleDataService candleDataService;

    @GetMapping("/candle/init-candles")
    public ResponseEntity<String> initializeCandleData() {
        log.info("Received request to initialize candle data");

        try {
            CompletableFuture.runAsync(() -> {
                try {
                    candleDataService.initializeAllCandleData();
                } catch (Exception e) {
                    log.error("Error during candle data initialization: {}", e.getMessage(), e);
                }
            });

            return ResponseEntity.ok("Candle data initialization started successfully. Check logs for progress.");

        } catch (Exception e) {
            log.error("Failed to start candle data initialization: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError()
                    .body("Failed to start candle data initialization: " + e.getMessage());
        }
    }

    @GetMapping("/candle/init-candles-minute")
    public ResponseEntity<String> initializeMinuteCandleData() {
        log.info("Received request to initialize minute candle data");

        try {
            CompletableFuture.runAsync(() -> {
                try {
                    candleDataService.initializeMinuteCandleData();
                } catch (Exception e) {
                    log.error("Error during candle data initialization: {}", e.getMessage(), e);
                }
            });

            return ResponseEntity.ok("Candle data initialization started successfully. Check logs for progress.");

        } catch (Exception e) {
            log.error("Failed to start candle data initialization: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError()
                    .body("Failed to start candle data initialization: " + e.getMessage());
        }
    }

//    @GetMapping("/candle/init-candles/sync")
//    public ResponseEntity<String> initializeCandleDataSync() {
//        log.info("Received request to initialize candle data synchronously");
//
//        try {
//            candleDataService.initializeAllCandleData();
//            return ResponseEntity.ok("Candle data initialization completed successfully.");
//
//        } catch (Exception e) {
//            log.error("Failed to initialize candle data: {}", e.getMessage(), e);
//            return ResponseEntity.internalServerError()
//                    .body("Failed to initialize candle data: " + e.getMessage());
//        }
//    }

    @GetMapping("/stocks/{stockCode}/candle")
    public ResponseEntity<CandleApiResponse> getCandleData(
            @PathVariable String stockCode,
            @RequestParam(defaultValue = "1min") String interval,
            @RequestParam(required = false) Long from,
            @RequestParam(required = false) Long to) {

        log.info("Received candle data request - stockCode: {}, interval: {}, from: {}, to: {}",
                stockCode, interval, from, to);

        try {
            CandleApiResponse response = candleDataService.getCandleData(stockCode, interval, from, to);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Failed to get candle data for stock {}: {}", stockCode, e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
    }
}