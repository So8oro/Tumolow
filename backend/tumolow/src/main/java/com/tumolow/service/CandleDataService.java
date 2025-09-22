package com.tumolow.service;

import com.tumolow.constants.StockSymbols;
import com.tumolow.dto.CandleApiResponse;
import com.tumolow.dto.CandleDataResponse;
import com.tumolow.dto.external.DbRestDailyCandleResponse;
import com.tumolow.dto.external.DbRestMinuteCandleResponse;
import com.tumolow.dto.external.DbRestMonthlyCandleResponse;
import com.tumolow.dto.external.DbRestWeeklyCandleResponse;
import com.tumolow.entity.DailyCandle;
import com.tumolow.entity.MinuteCandle;
import com.tumolow.entity.MonthlyCandle;
import com.tumolow.entity.WeeklyCandle;
import com.tumolow.infrastructure.DbRestClient;
import com.tumolow.repository.DailyCandleRepository;
import com.tumolow.repository.MinuteCandleRepository;
import com.tumolow.repository.MonthlyCandleRepository;
import com.tumolow.repository.WeeklyCandleRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CandleDataService {

    private final DbRestClient dbRestClient;
    private final MinuteCandleRepository minuteCandleRepository;
    private final DailyCandleRepository dailyCandleRepository;
    private final WeeklyCandleRepository weeklyCandleRepository;
    private final MonthlyCandleRepository monthlyCandleRepository;

    private final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMdd");
    private final ZoneId SEOUL_ZONE = ZoneId.of("Asia/Seoul");

    // TimescaleDB 성능 보호를 위한 기본 제한값
    private static final int DEFAULT_LIMIT_MINUTE = 1440; // 1일치 분봉 (24 * 60)
    private static final int DEFAULT_LIMIT_DAILY = 365;   // 1년치 일봉
    private static final int DEFAULT_LIMIT_WEEKLY = 52;   // 1년치 주봉
    private static final int DEFAULT_LIMIT_MONTHLY = 60;  // 5년치 월봉

    @Transactional
    public void initializeAllCandleData() {
        log.info("Starting candle data initialization for all groups and symbols");

        for (int groupId = 0; groupId < StockSymbols.ALL_GROUPS.size(); groupId++) {
            List<String> symbols = StockSymbols.ALL_GROUPS.get(groupId);
            log.info("Processing group {} with {} symbols", groupId, symbols.size());

            for (String stockCode : symbols) {
                try {
                    log.info("Processing stock code: {} in group: {}", stockCode, groupId);
                    initializeCandleDataForStock(groupId, stockCode);
                } catch (Exception e) {
                    log.error("Error processing stock code {} in group {}: {}", stockCode, groupId, e.getMessage(), e);
                }
            }
        }

        log.info("Completed candle data initialization");
    }

    private void initializeCandleDataForStock(int groupId, String stockCode) {
        LocalDate now = LocalDate.now();
        LocalDate oneWeekAgo = now.minusWeeks(1);
        LocalDate oneYearAgo = now.minusYears(1);

        String todayStr = now.format(DATE_FORMATTER);
        String oneWeekAgoStr = oneWeekAgo.format(DATE_FORMATTER);
        String oneYearAgoStr = oneYearAgo.format(DATE_FORMATTER);

        saveMinuteCandles(groupId, stockCode, oneWeekAgoStr);
        saveDailyCandles(groupId, stockCode, oneYearAgoStr, todayStr);
        saveWeeklyCandles(groupId, stockCode, oneYearAgoStr, todayStr);
        saveMonthlyCandles(groupId, stockCode, oneYearAgoStr, todayStr);
    }

    private void saveMinuteCandles(int groupId, String stockCode, String startDate) {
        try {
            List<DbRestMinuteCandleResponse.MinuteCandleItem> minuteData =
                dbRestClient.getMinuteCandleData(groupId, stockCode, startDate);

            List<MinuteCandle> candles = new ArrayList<>();
            for (DbRestMinuteCandleResponse.MinuteCandleItem item : minuteData) {
                MinuteCandle candle = convertToMinuteCandle(stockCode, item);
                if (candle != null) {
                    candles.add(candle);
                }
            }

            if (!candles.isEmpty()) {
                minuteCandleRepository.saveAll(candles);
                log.info("Saved {} minute candles for stock: {}", candles.size(), stockCode);
            }
        } catch (Exception e) {
            log.error("Error saving minute candles for stock {}: {}", stockCode, e.getMessage(), e);
        }
    }

    private void saveDailyCandles(int groupId, String stockCode, String startDate, String endDate) {
        try {
            List<DbRestDailyCandleResponse.DailyCandleItem> dailyData =
                dbRestClient.getDailyCandleData(groupId, stockCode, startDate, endDate);

            List<DailyCandle> candles = new ArrayList<>();
            for (DbRestDailyCandleResponse.DailyCandleItem item : dailyData) {
                DailyCandle candle = convertToDailyCandle(stockCode, item);
                if (candle != null) {
                    candles.add(candle);
                }
            }

            if (!candles.isEmpty()) {
                dailyCandleRepository.saveAll(candles);
                log.info("Saved {} daily candles for stock: {}", candles.size(), stockCode);
            }
        } catch (Exception e) {
            log.error("Error saving daily candles for stock {}: {}", stockCode, e.getMessage(), e);
        }
    }

    private void saveWeeklyCandles(int groupId, String stockCode, String startDate, String endDate) {
        try {
            List<DbRestWeeklyCandleResponse.WeeklyCandleItem> weeklyData =
                dbRestClient.getWeeklyCandleData(groupId, stockCode, startDate, endDate);

            List<WeeklyCandle> candles = new ArrayList<>();
            for (DbRestWeeklyCandleResponse.WeeklyCandleItem item : weeklyData) {
                WeeklyCandle candle = convertToWeeklyCandle(stockCode, item);
                if (candle != null) {
                    candles.add(candle);
                }
            }

            if (!candles.isEmpty()) {
                weeklyCandleRepository.saveAll(candles);
                log.info("Saved {} weekly candles for stock: {}", candles.size(), stockCode);
            }
        } catch (Exception e) {
            log.error("Error saving weekly candles for stock {}: {}", stockCode, e.getMessage(), e);
        }
    }

    private void saveMonthlyCandles(int groupId, String stockCode, String startDate, String endDate) {
        try {
            List<DbRestMonthlyCandleResponse.MonthlyCandleItem> monthlyData =
                dbRestClient.getMonthlyCandleData(groupId, stockCode, startDate, endDate);

            List<MonthlyCandle> candles = new ArrayList<>();
            for (DbRestMonthlyCandleResponse.MonthlyCandleItem item : monthlyData) {
                MonthlyCandle candle = convertToMonthlyCandle(stockCode, item);
                if (candle != null) {
                    candles.add(candle);
                }
            }

            if (!candles.isEmpty()) {
                monthlyCandleRepository.saveAll(candles);
                log.info("Saved {} monthly candles for stock: {}", candles.size(), stockCode);
            }
        } catch (Exception e) {
            log.error("Error saving monthly candles for stock {}: {}", stockCode, e.getMessage(), e);
        }
    }

    private MinuteCandle convertToMinuteCandle(String stockCode, DbRestMinuteCandleResponse.MinuteCandleItem item) {
        try {
            if (item.getDate() == null || item.getHour() == null) {
                return null;
            }

            String dateTimeStr = item.getDate() + item.getHour();
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
            ZonedDateTime time = ZonedDateTime.of(
                java.time.LocalDateTime.parse(dateTimeStr, formatter),
                SEOUL_ZONE
            );

            return MinuteCandle.builder()
                    .time(time)
                    .stockCode(stockCode)
                    .open(parseLong(item.getOpen()))
                    .high(parseLong(item.getHigh()))
                    .low(parseLong(item.getLow()))
                    .close(parseLong(item.getClose()))
                    .volume(parseLong(item.getVolume()))
                    .build();
        } catch (Exception e) {
            log.warn("Failed to convert minute candle data for stock {}: {}", stockCode, e.getMessage());
            return null;
        }
    }

    private DailyCandle convertToDailyCandle(String stockCode, DbRestDailyCandleResponse.DailyCandleItem item) {
        try {
            if (item.getDate() == null) {
                return null;
            }

            LocalDate date = LocalDate.parse(item.getDate(), DATE_FORMATTER);

            return DailyCandle.builder()
                    .time(date)
                    .stockCode(stockCode)
                    .open(parseLong(item.getOpen()))
                    .high(parseLong(item.getHigh()))
                    .low(parseLong(item.getLow()))
                    .close(parseLong(item.getClose()))
                    .volume(parseLong(item.getVolume()))
                    .build();
        } catch (Exception e) {
            log.warn("Failed to convert daily candle data for stock {}: {}", stockCode, e.getMessage());
            return null;
        }
    }

    private WeeklyCandle convertToWeeklyCandle(String stockCode, DbRestWeeklyCandleResponse.WeeklyCandleItem item) {
        try {
            if (item.getDate() == null) {
                return null;
            }

            LocalDate date = LocalDate.parse(item.getDate(), DATE_FORMATTER);

            return WeeklyCandle.builder()
                    .time(date)
                    .stockCode(stockCode)
                    .open(parseLong(item.getOpen()))
                    .high(parseLong(item.getHigh()))
                    .low(parseLong(item.getLow()))
                    .close(parseLong(item.getClose()))
                    .volume(parseLong(item.getVolume()))
                    .build();
        } catch (Exception e) {
            log.warn("Failed to convert weekly candle data for stock {}: {}", stockCode, e.getMessage());
            return null;
        }
    }

    private MonthlyCandle convertToMonthlyCandle(String stockCode, DbRestMonthlyCandleResponse.MonthlyCandleItem item) {
        try {
            if (item.getDate() == null) {
                return null;
            }

            LocalDate date = LocalDate.parse(item.getDate(), DATE_FORMATTER);

            return MonthlyCandle.builder()
                    .time(date)
                    .stockCode(stockCode)
                    .open(parseLong(item.getOpen()))
                    .high(parseLong(item.getHigh()))
                    .low(parseLong(item.getLow()))
                    .close(parseLong(item.getClose()))
                    .volume(parseLong(item.getVolume()))
                    .build();
        } catch (Exception e) {
            log.warn("Failed to convert monthly candle data for stock {}: {}", stockCode, e.getMessage());
            return null;
        }
    }

    private Long parseLong(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        try {
            return Long.parseLong(value);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    public CandleApiResponse getCandleData(String stockCode, String interval, Long fromTs, Long toTs) {
        log.info("Fetching candle data for stock: {}, interval: {}", stockCode, interval);

        try {
            List<CandleDataResponse> candleData = switch (interval.toLowerCase()) {
                case "1min" -> getMinuteCandleData(stockCode, fromTs, toTs);
                case "day" -> getDailyCandleData(stockCode, fromTs, toTs);
                case "week" -> getWeeklyCandleData(stockCode, fromTs, toTs);
                case "month" -> getMonthlyCandleData(stockCode, fromTs, toTs);
                default -> {
                    log.warn("Unknown interval: {}, defaulting to 1min", interval);
                    yield getMinuteCandleData(stockCode, fromTs, toTs);
                }
            };

            return CandleApiResponse.builder()
                    .out(candleData)
                    .build();

        } catch (Exception e) {
            log.error("Error fetching candle data for stock {}: {}", stockCode, e.getMessage(), e);
            return CandleApiResponse.builder()
                    .out(new ArrayList<>())
                    .build();
        }
    }

    private List<CandleDataResponse> getMinuteCandleData(String stockCode, Long fromTs, Long toTs) {
        ZonedDateTime from = getDefaultFromTime(fromTs, 1); // 1 day default
        ZonedDateTime to = getDefaultToTime(toTs);

        // TimescaleDB 최적화: 시간 범위 + 제한으로 성능 보호
        List<MinuteCandle> candles = minuteCandleRepository
                .findByTimeRangeAndStockCodeWithLimit(from, to, stockCode, DEFAULT_LIMIT_MINUTE);

        log.debug("Retrieved {} minute candles for stock: {} from {} to {}",
                candles.size(), stockCode, from, to);

        return candles.stream()
                .map(this::convertMinuteCandleToResponse)
                .collect(Collectors.toList());
    }

    private List<CandleDataResponse> getDailyCandleData(String stockCode, Long fromTs, Long toTs) {
        LocalDate from = getDefaultFromDate(fromTs, 30); // 30 days default
        LocalDate to = getDefaultToDate(toTs);

        // TimescaleDB 최적화: 시간 범위 + 제한으로 성능 보호
        List<DailyCandle> candles = dailyCandleRepository
                .findByTimeRangeAndStockCodeWithLimit(from, to, stockCode, DEFAULT_LIMIT_DAILY);

        log.debug("Retrieved {} daily candles for stock: {} from {} to {}",
                candles.size(), stockCode, from, to);

        return candles.stream()
                .map(this::convertDailyCandleToResponse)
                .collect(Collectors.toList());
    }

    private List<CandleDataResponse> getWeeklyCandleData(String stockCode, Long fromTs, Long toTs) {
        LocalDate from = getDefaultFromDate(fromTs, 90); // 90 days default
        LocalDate to = getDefaultToDate(toTs);

        // TimescaleDB 최적화: 시간 범위 + 제한으로 성능 보호
        List<WeeklyCandle> candles = weeklyCandleRepository
                .findByTimeRangeAndStockCodeWithLimit(from, to, stockCode, DEFAULT_LIMIT_WEEKLY);

        log.debug("Retrieved {} weekly candles for stock: {} from {} to {}",
                candles.size(), stockCode, from, to);

        return candles.stream()
                .map(this::convertWeeklyCandleToResponse)
                .collect(Collectors.toList());
    }

    private List<CandleDataResponse> getMonthlyCandleData(String stockCode, Long fromTs, Long toTs) {
        LocalDate from = getDefaultFromDate(fromTs, 365); // 1 year default
        LocalDate to = getDefaultToDate(toTs);

        // TimescaleDB 최적화: 시간 범위 + 제한으로 성능 보호
        List<MonthlyCandle> candles = monthlyCandleRepository
                .findByTimeRangeAndStockCodeWithLimit(from, to, stockCode, DEFAULT_LIMIT_MONTHLY);

        log.debug("Retrieved {} monthly candles for stock: {} from {} to {}",
                candles.size(), stockCode, from, to);

        return candles.stream()
                .map(this::convertMonthlyCandleToResponse)
                .collect(Collectors.toList());
    }

    private ZonedDateTime getDefaultFromTime(Long fromTs, int defaultDays) {
        if (fromTs != null) {
            return Instant.ofEpochMilli(fromTs).atZone(SEOUL_ZONE);
        }
        return ZonedDateTime.now(SEOUL_ZONE).minusDays(defaultDays);
    }

    private ZonedDateTime getDefaultToTime(Long toTs) {
        if (toTs != null) {
            return Instant.ofEpochMilli(toTs).atZone(SEOUL_ZONE);
        }
        return ZonedDateTime.now(SEOUL_ZONE);
    }

    private LocalDate getDefaultFromDate(Long fromTs, int defaultDays) {
        if (fromTs != null) {
            return Instant.ofEpochMilli(fromTs).atZone(SEOUL_ZONE).toLocalDate();
        }
        return LocalDate.now().minusDays(defaultDays);
    }

    private LocalDate getDefaultToDate(Long toTs) {
        if (toTs != null) {
            return Instant.ofEpochMilli(toTs).atZone(SEOUL_ZONE).toLocalDate();
        }
        return LocalDate.now();
    }

    private CandleDataResponse convertMinuteCandleToResponse(MinuteCandle candle) {
        return CandleDataResponse.builder()
                .baseTime(candle.getTime().toInstant().toEpochMilli())
                .stockCode(candle.getStockCode())
                .volume(candle.getVolume())
                .low(candle.getLow())
                .open(candle.getOpen())
                .close(candle.getClose())
                .high(candle.getHigh())
                .build();
    }

    private CandleDataResponse convertDailyCandleToResponse(DailyCandle candle) {
        ZonedDateTime zonedDateTime = candle.getTime().atStartOfDay(SEOUL_ZONE);
        return CandleDataResponse.builder()
                .baseTime(zonedDateTime.toInstant().toEpochMilli())
                .stockCode(candle.getStockCode())
                .volume(candle.getVolume())
                .low(candle.getLow())
                .open(candle.getOpen())
                .close(candle.getClose())
                .high(candle.getHigh())
                .build();
    }

    private CandleDataResponse convertWeeklyCandleToResponse(WeeklyCandle candle) {
        ZonedDateTime zonedDateTime = candle.getTime().atStartOfDay(SEOUL_ZONE);
        return CandleDataResponse.builder()
                .baseTime(zonedDateTime.toInstant().toEpochMilli())
                .stockCode(candle.getStockCode())
                .volume(candle.getVolume())
                .low(candle.getLow())
                .open(candle.getOpen())
                .close(candle.getClose())
                .high(candle.getHigh())
                .build();
    }

    private CandleDataResponse convertMonthlyCandleToResponse(MonthlyCandle candle) {
        ZonedDateTime zonedDateTime = candle.getTime().atStartOfDay(SEOUL_ZONE);
        return CandleDataResponse.builder()
                .baseTime(zonedDateTime.toInstant().toEpochMilli())
                .stockCode(candle.getStockCode())
                .volume(candle.getVolume())
                .low(candle.getLow())
                .open(candle.getOpen())
                .close(candle.getClose())
                .high(candle.getHigh())
                .build();
    }
}