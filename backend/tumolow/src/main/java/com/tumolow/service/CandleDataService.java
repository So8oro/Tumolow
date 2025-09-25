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
import com.tumolow.repository.timescale.DailyCandleRepository;
import com.tumolow.repository.timescale.MinuteCandleRepository;
import com.tumolow.repository.timescale.MonthlyCandleRepository;
import com.tumolow.repository.timescale.WeeklyCandleRepository;
import jakarta.annotation.PostConstruct;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Profile("!test")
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

    /**
     * 서비스 초기화 시 Repository 메서드가 정상적으로 동작하는지 검증합니다.
     */
    @PostConstruct
    public void validateRepositoryMethods() {
        try {
            // existsByTimeAndStockCode 메서드 테스트
            ZonedDateTime testTime = ZonedDateTime.now(SEOUL_ZONE);
            boolean exists = minuteCandleRepository.existsByTimeAndStockCode(testTime, "TEST");
            log.info("Repository validation successful - existsByTimeAndStockCode method working");
        } catch (Exception e) {
            log.error("Repository validation failed - existsByTimeAndStockCode method error: {}", e.getMessage());
            throw new RuntimeException(
                    "CandleDataService initialization failed due to repository method validation error", e);
        }
    }

    /**
     * 모든 주식 그룹과 종목에 대해 캔들 데이터를 초기화합니다. 각 그룹의 모든 종목에 대해 분봉, 일봉, 주봉, 월봉 데이터를 수집하여 저장합니다.
     */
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

    @Transactional
    public void initializeMinuteCandleData() {
        log.info("Starting minute candle data initialization for all groups and symbols");

        for (int groupId = 0; groupId < StockSymbols.ALL_GROUPS.size(); groupId++) {
            List<String> symbols = StockSymbols.ALL_GROUPS.get(groupId);
            log.info("Minute candle: Processing group {} with {} symbols", groupId, symbols.size());

            for (String stockCode : symbols) {
                try {
                    log.info("Minute candle: Processing stock code: {} in group: {}", stockCode, groupId);
                    initializeMinuteCandleDataForStock(groupId, stockCode);
                } catch (Exception e) {
                    log.error("Minute candle: Error processing stock code {} in group {}: {}", stockCode, groupId,
                            e.getMessage(), e);
                }
            }
        }

        log.info("Completed minute candle data initialization");
    }

    /**
     * 특정 종목에 대한 캔들 데이터를 초기화합니다. 1주일치 분봉 데이터와 1년치 일봉, 주봉, 월봉 데이터를 수집합니다.
     *
     * @param groupId   종목이 속한 그룹 ID
     * @param stockCode 주식 종목 코드
     */
    private void initializeCandleDataForStock(int groupId, String stockCode) {
        LocalDate now = LocalDate.now();
        LocalDate oneWeekAgo = now.minusWeeks(1);
        LocalDate oneYearAgo = now.minusYears(3);

        String todayStr = now.format(DATE_FORMATTER);
        String oneWeekAgoStr = oneWeekAgo.format(DATE_FORMATTER);
        String oneYearAgoStr = oneYearAgo.format(DATE_FORMATTER);

        saveMinuteCandles(groupId, stockCode, oneWeekAgoStr, todayStr);
        saveDailyCandles(groupId, stockCode, oneYearAgoStr, todayStr);
        saveWeeklyCandles(groupId, stockCode, oneYearAgoStr, todayStr);
        saveMonthlyCandles(groupId, stockCode, oneYearAgoStr, todayStr);
    }

    private void initializeMinuteCandleDataForStock(int groupId, String stockCode) {
        LocalDate now = LocalDate.now();
        LocalDate oneWeekAgo = now.minusWeeks(1);

        String oneWeekAgoStr = oneWeekAgo.format(DATE_FORMATTER);
        String todayStr = now.format(DATE_FORMATTER);

        saveMinuteCandles(groupId, stockCode, oneWeekAgoStr, todayStr);
    }

    /**
     * 1분마다 이전 1분 전의 MinuteCandles을 호출해 저장합니다. 모든 주식 그룹과 종목에 대해 최신 분봉 데이터를 수집합니다.
     */
    @Scheduled(cron = "*/5 * 9-14 * * MON-FRI", zone = "Asia/Seoul") // 평일 9:00-14:59에만 5초마다 실행
    @Scheduled(cron = "*/5 0-19 15 * * MON-FRI", zone = "Asia/Seoul") // 평일 15:00-15:19에만 5초마다 실행
    public void updateLatestMinuteCandles() {
        log.info("Starting scheduled update of latest minute candles");

        LocalDate today = LocalDate.now();
        String todayStr = today.format(DATE_FORMATTER);

        for (int groupId = 0; groupId < StockSymbols.ALL_GROUPS.size(); groupId++) {
            List<String> symbols = StockSymbols.ALL_GROUPS.get(groupId);

            for (String stockCode : symbols) {
                try {
                    saveLast3MinuteCandles(groupId, stockCode, todayStr);
                } catch (Exception e) {
                    log.error("Error updating latest minute candle for stock {} in group {}: {}",
                            stockCode, groupId, e.getMessage(), e);
                }
            }
        }
        log.info("Completed scheduled update of latest minute candles");
    }

    /**
     * 매일 오후 8시에 하루 전의 DailyCandles을 호출해 저장합니다. 모든 주식 그룹과 종목에 대해 전일 일봉 데이터를 수집합니다.
     */
    @Scheduled(cron = "0 0 8 * * ?", zone = "Asia/Seoul") // 매일 오전 8시 실행
    public void updateLatestDailyCandles() {
        log.info("Starting scheduled update of latest daily candles");

        LocalDate yesterday = LocalDate.now().minusDays(1);
        String yesterdayStr = yesterday.format(DATE_FORMATTER);

        for (int groupId = 0; groupId < StockSymbols.ALL_GROUPS.size(); groupId++) {
            List<String> symbols = StockSymbols.ALL_GROUPS.get(groupId);

            for (String stockCode : symbols) {
                try {
                    updateLatestDailyCandleForStock(groupId, stockCode, yesterdayStr);
                } catch (Exception e) {
                    log.error("Error updating latest daily candle for stock {} in group {}: {}",
                            stockCode, groupId, e.getMessage(), e);
                }
            }
        }
        log.info("Completed scheduled update of latest daily candles");
    }


    /**
     * 특정 종목의 최신 분봉 데이터를 업데이트합니다.
     *
     * @param groupId   종목이 속한 그룹 ID
     * @param stockCode 주식 종목 코드
     * @param date      데이터 조회 날짜 (yyyyMMdd 형식)
     */
    private void updateLatestMinuteCandleForStock(int groupId, String stockCode, String date) {
        try {
            List<DbRestMinuteCandleResponse.MinuteCandleItem> minuteData =
                    dbRestClient.getMinuteCandleData(groupId, stockCode, date);

            if (minuteData.isEmpty()) {
                return;
            }

            // 최신 데이터만 처리 (가장 최근의 분봉 데이터)
            DbRestMinuteCandleResponse.MinuteCandleItem latestItem = minuteData.get(minuteData.size() - 1);
            MinuteCandle candle = convertToMinuteCandle(stockCode, latestItem);

            if (candle != null) {
                // 중복 체크: 같은 시간의 데이터가 이미 존재하는지 확인
                boolean exists = minuteCandleRepository.existsByTimeAndStockCode(candle.getTime(), stockCode);

                if (!exists) {
                    minuteCandleRepository.save(candle);
                    log.debug("Saved new minute candle for stock: {} at time: {}", stockCode, candle.getTime());
                } else {
                    log.debug("Minute candle already exists for stock: {} at time: {} - skipping", stockCode,
                            candle.getTime());
                }
            }
        } catch (Exception e) {
            log.error("Error updating latest minute candle for stock {}: {}", stockCode, e.getMessage(), e);
        }
    }

    /**
     * 특정 종목의 최신 일봉 데이터를 업데이트합니다.
     *
     * @param groupId   종목이 속한 그룹 ID
     * @param stockCode 주식 종목 코드
     * @param date      데이터 조회 날짜 (yyyyMMdd 형식)
     */
    private void updateLatestDailyCandleForStock(int groupId, String stockCode, String date) {
        try {
            List<DbRestDailyCandleResponse.DailyCandleItem> dailyData =
                    dbRestClient.getDailyCandleData(groupId, stockCode, date, date);

            if (dailyData.isEmpty()) {
                return;
            }

            // 해당 날짜의 일봉 데이터 처리
            DbRestDailyCandleResponse.DailyCandleItem item = dailyData.get(0);
            DailyCandle candle = convertToDailyCandle(stockCode, item);

            if (candle != null) {
                // 중복 체크: 같은 날짜의 데이터가 이미 존재하는지 확인
                boolean exists = dailyCandleRepository.existsByTimeAndStockCode(candle.getTime(), stockCode);

                if (!exists) {
                    dailyCandleRepository.save(candle);
                    log.debug("Saved new daily candle for stock: {} at date: {}", stockCode, candle.getTime());
                } else {
                    log.debug("Daily candle already exists for stock: {} at date: {} - skipping", stockCode,
                            candle.getTime());
                }
            }
        } catch (Exception e) {
            log.error("Error updating latest daily candle for stock {}: {}", stockCode, e.getMessage(), e);
        }
    }


    /**
     * 외부 API에서 분봉 데이터를 조회하여 데이터베이스에 저장합니다.
     *
     * @param groupId   종목이 속한 그룹 ID
     * @param stockCode 주식 종목 코드
     * @param startDate 데이터 조회 시작일 (yyyyMMdd 형식)
     * @param endDate   데이터 조회 종료일 (yyyyMMdd 형식)
     */
    private void saveMinuteCandles(int groupId, String stockCode, String startDate, String endDate) {
        try {
            List<DbRestMinuteCandleResponse.MinuteCandleItem> minuteData =
                    dbRestClient.getMinuteCandleDataRange(groupId, stockCode, startDate, endDate);

            List<MinuteCandle> candles = new ArrayList<>();
            for (DbRestMinuteCandleResponse.MinuteCandleItem item : minuteData) {
                MinuteCandle candle = convertToMinuteCandle(stockCode, item);
                if (candle != null) {
                    candles.add(candle);
                }
            }

            if (!candles.isEmpty()) {
                //minuteCandleRepository.saveAll(candles);
                int saveCnt = 0;
                for (MinuteCandle candle : candles) {
                    try {
                        minuteCandleRepository.save(candle);
                        ++saveCnt;
                    } catch (Exception e) {
                        log.debug("Failed to save candle: {}", e.getMessage());
                    }
                }
                log.info("Saved {} minute candles for stock: {}", saveCnt, stockCode);
            }
        } catch (Exception e) {
            log.error("Error saving minute candles for stock {}: {}", stockCode, e.getMessage(), e);
        }
    }

    /**
     * 외부 API에서 분봉 데이터를 조회하여 데이터베이스에 저장합니다.
     *
     * @param groupId   종목이 속한 그룹 ID
     * @param stockCode 주식 종목 코드
     * @param startDate 데이터 조회 시작일 (yyyyMMdd 형식)
     */
    private void saveLast3MinuteCandles(int groupId, String stockCode, String startDate) {
        try {
            List<DbRestMinuteCandleResponse.MinuteCandleItem> minuteData =
                    dbRestClient.getLast3MinuteCandleData(groupId, stockCode, startDate);

            List<MinuteCandle> candles = new ArrayList<>();
            for (DbRestMinuteCandleResponse.MinuteCandleItem item : minuteData) {
                MinuteCandle candle = convertToMinuteCandle(stockCode, item);
                if (candle != null) {
                    candles.add(candle);
                }
            }

            if (!candles.isEmpty()) {
                //minuteCandleRepository.saveAll(candles);
                int saveCnt = 0;
                for (MinuteCandle candle : candles) {
                    try {
                        minuteCandleRepository.save(candle);
                        ++saveCnt;
                    } catch (Exception e) {
                        log.debug("Failed to save candle: {}", e.getMessage());
                    }
                }
                log.info("Saved {} minute candles for stock: {}", saveCnt, stockCode);
            }
        } catch (Exception e) {
            log.error("Error saving minute candles for stock {}: {}", stockCode, e.getMessage(), e);
        }
    }

    /**
     * 외부 API에서 일봉 데이터를 조회하여 데이터베이스에 저장합니다.
     *
     * @param groupId   종목이 속한 그룹 ID
     * @param stockCode 주식 종목 코드
     * @param startDate 데이터 조회 시작일 (yyyyMMdd 형식)
     * @param endDate   데이터 조회 종료일 (yyyyMMdd 형식)
     */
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

    /**
     * 외부 API에서 주봉 데이터를 조회하여 데이터베이스에 저장합니다.
     *
     * @param groupId   종목이 속한 그룹 ID
     * @param stockCode 주식 종목 코드
     * @param startDate 데이터 조회 시작일 (yyyyMMdd 형식)
     * @param endDate   데이터 조회 종료일 (yyyyMMdd 형식)
     */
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

    /**
     * 외부 API에서 월봉 데이터를 조회하여 데이터베이스에 저장합니다.
     *
     * @param groupId   종목이 속한 그룹 ID
     * @param stockCode 주식 종목 코드
     * @param startDate 데이터 조회 시작일 (yyyyMMdd 형식)
     * @param endDate   데이터 조회 종료일 (yyyyMMdd 형식)
     */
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

    /**
     * 외부 API 응답 데이터를 MinuteCandle 엔티티로 변환합니다.
     *
     * @param stockCode 주식 종목 코드
     * @param item      외부 API에서 받은 분봉 데이터 항목
     * @return 변환된 MinuteCandle 엔티티, 변환 실패 시 null
     */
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
            log.debug("Failed to convert minute candle data for stock {}: {}", stockCode, e.getMessage());
            return null;
        }
    }

    /**
     * 외부 API 응답 데이터를 DailyCandle 엔티티로 변환합니다.
     *
     * @param stockCode 주식 종목 코드
     * @param item      외부 API에서 받은 일봉 데이터 항목
     * @return 변환된 DailyCandle 엔티티, 변환 실패 시 null
     */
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

    /**
     * 외부 API 응답 데이터를 WeeklyCandle 엔티티로 변환합니다.
     *
     * @param stockCode 주식 종목 코드
     * @param item      외부 API에서 받은 주봉 데이터 항목
     * @return 변환된 WeeklyCandle 엔티티, 변환 실패 시 null
     */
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

    /**
     * 외부 API 응답 데이터를 MonthlyCandle 엔티티로 변환합니다.
     *
     * @param stockCode 주식 종목 코드
     * @param item      외부 API에서 받은 월봉 데이터 항목
     * @return 변환된 MonthlyCandle 엔티티, 변환 실패 시 null
     */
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

    /**
     * 문자열을 Long 타입으로 안전하게 파싱합니다.
     *
     * @param value 파싱할 문자열
     * @return 파싱된 Long 값, 파싱 불가능한 경우 null
     */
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

    /**
     * 주어진 조건에 따라 캔들 데이터를 조회합니다.
     *
     * @param stockCode 주식 종목 코드
     * @param interval  캔들 간격 (1min, day, week, month)
     * @param fromTs    조회 시작 시점 (Unix timestamp, null인 경우 기본값 적용)
     * @param toTs      조회 종료 시점 (Unix timestamp, null인 경우 현재 시각)
     * @return 캔들 데이터 응답 객체
     */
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

    /**
     * 분봉 캔들 데이터를 조회합니다.
     *
     * @param stockCode 주식 종목 코드
     * @param fromTs    조회 시작 시점 (Unix timestamp)
     * @param toTs      조회 종료 시점 (Unix timestamp)
     * @return 분봉 캔들 데이터 응답 리스트
     */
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

    /**
     * 일봉 캔들 데이터를 조회합니다.
     *
     * @param stockCode 주식 종목 코드
     * @param fromTs    조회 시작 시점 (Unix timestamp)
     * @param toTs      조회 종료 시점 (Unix timestamp)
     * @return 일봉 캔들 데이터 응답 리스트
     */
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

    /**
     * 주봉 캔들 데이터를 조회합니다.
     *
     * @param stockCode 주식 종목 코드
     * @param fromTs    조회 시작 시점 (Unix timestamp)
     * @param toTs      조회 종료 시점 (Unix timestamp)
     * @return 주봉 캔들 데이터 응답 리스트
     */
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

    /**
     * 월봉 캔들 데이터를 조회합니다.
     *
     * @param stockCode 주식 종목 코드
     * @param fromTs    조회 시작 시점 (Unix timestamp)
     * @param toTs      조회 종료 시점 (Unix timestamp)
     * @return 월봉 캔들 데이터 응답 리스트
     */
    private List<CandleDataResponse> getMonthlyCandleData(String stockCode, Long fromTs, Long toTs) {
        LocalDate from = getDefaultFromDate(fromTs, 1000); // 1 year default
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

    /**
     * 시작 시간의 기본값을 계산합니다.
     *
     * @param fromTs      사용자가 지정한 시작 시점 (Unix timestamp)
     * @param defaultDays fromTs가 null인 경우 사용할 기본 일수
     * @return 계산된 시작 시간 (ZonedDateTime)
     */
    private ZonedDateTime getDefaultFromTime(Long fromTs, int defaultDays) {
//        if (fromTs != null) {
//            //return Instant.ofEpochMilli(fromTs).atZone(SEOUL_ZONE);
//            return Instant.ofEpochMilli(fromTs).atZone(ZoneOffset.UTC);
//        }
//        //return ZonedDateTime.now(SEOUL_ZONE).minusDays(defaultDays);
        return ZonedDateTime.now(ZoneOffset.UTC).minusDays(500);
    }

    /**
     * 종료 시간의 기본값을 계산합니다.
     *
     * @param toTs 사용자가 지정한 종료 시점 (Unix timestamp)
     * @return 계산된 종료 시간 (ZonedDateTime), null인 경우 현재 시각
     */
    private ZonedDateTime getDefaultToTime(Long toTs) {
//        if (toTs != null) {
//            //return Instant.ofEpochMilli(toTs).atZone(SEOUL_ZONE);
//            return Instant.ofEpochMilli(toTs).atZone(ZoneOffset.UTC);
//        }
//        //return ZonedDateTime.now(SEOUL_ZONE);
        return ZonedDateTime.now(ZoneOffset.UTC);
    }

    /**
     * 시작 날짜의 기본값을 계산합니다.
     *
     * @param fromTs      사용자가 지정한 시작 시점 (Unix timestamp)
     * @param defaultDays fromTs가 null인 경우 사용할 기본 일수
     * @return 계산된 시작 날짜 (LocalDate)
     */
    private LocalDate getDefaultFromDate(Long fromTs, int defaultDays) {
//        if (fromTs != null) {
////            return Instant.ofEpochMilli(fromTs).atZone(SEOUL_ZONE).toLocalDate();
//            return Instant.ofEpochMilli(fromTs).atZone(ZoneOffset.UTC).toLocalDate();
//        }
//        //return LocalDate.now().minusDays(defaultDays);
        return LocalDate.now(ZoneOffset.UTC).minusDays(1000);
    }

    /**
     * 종료 날짜의 기본값을 계산합니다.
     *
     * @param toTs 사용자가 지정한 종료 시점 (Unix timestamp)
     * @return 계산된 종료 날짜 (LocalDate), null인 경우 현재 날짜
     */
    private LocalDate getDefaultToDate(Long toTs) {
//        if (toTs != null) {
//            //return Instant.ofEpochMilli(toTs).atZone(SEOUL_ZONE).toLocalDate();
//            return Instant.ofEpochMilli(toTs).atZone(ZoneOffset.UTC).toLocalDate();
//        }
////        return LocalDate.now();
        return LocalDate.now(ZoneOffset.UTC);
    }

    /**
     * MinuteCandle 엔티티를 API 응답 형태로 변환합니다.
     *
     * @param candle 변환할 MinuteCandle 엔티티
     * @return CandleDataResponse 응답 객체
     */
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

    /**
     * DailyCandle 엔티티를 API 응답 형태로 변환합니다.
     *
     * @param candle 변환할 DailyCandle 엔티티
     * @return CandleDataResponse 응답 객체
     */
    private CandleDataResponse convertDailyCandleToResponse(DailyCandle candle) {
        ZonedDateTime zonedDateTime = candle.getTime().atStartOfDay(ZoneOffset.UTC);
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

    /**
     * WeeklyCandle 엔티티를 API 응답 형태로 변환합니다.
     *
     * @param candle 변환할 WeeklyCandle 엔티티
     * @return CandleDataResponse 응답 객체
     */
    private CandleDataResponse convertWeeklyCandleToResponse(WeeklyCandle candle) {
        ZonedDateTime zonedDateTime = candle.getTime().atStartOfDay(ZoneOffset.UTC);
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

    /**
     * MonthlyCandle 엔티티를 API 응답 형태로 변환합니다.
     *
     * @param candle 변환할 MonthlyCandle 엔티티
     * @return CandleDataResponse 응답 객체
     */
    private CandleDataResponse convertMonthlyCandleToResponse(MonthlyCandle candle) {
        ZonedDateTime zonedDateTime = candle.getTime().atStartOfDay(ZoneOffset.UTC);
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