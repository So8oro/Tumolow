package com.tumolow.util;

import com.tumolow.dto.ExecInfo;
import com.tumolow.dto.QuoteInfo;
import com.tumolow.dto.QuoteItem;
import com.tumolow.dto.external.DbWebSocketExecResponse;
import com.tumolow.dto.external.DbWebSocketQuoteResponse;
import java.util.HashMap;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;

@Slf4j
public class DbResponseParser {
    public static ExecInfo parseExecMessage(DbWebSocketExecResponse response) {
        DbWebSocketExecResponse.Body body = response.getBody();

        return ExecInfo.builder()
                .stockCode(body.getStockCode())
                .price(parseStringToLong(body.getPrice()))
                .high(parseStringToLong(body.getHigh()))
                .low(parseStringToLong(body.getLow()))
                .open(parseStringToLong(body.getOpen()))
                .standard(parseStringToLong(body.getStandard()))
                .change(parseStringToLong(body.getChange()))
                .changeRate(parseStringToDouble(body.getChangeRate()))
                .volume(parseStringToLong(body.getVolume()))
                .amount(parseStringToLong(body.getAmount()))
                .baseTime(parseTime(body.getTime()))
                .build();
    }

    public static QuoteInfo parseQuoteMessage(DbWebSocketQuoteResponse response) {
        DbWebSocketQuoteResponse.Body body = response.getBody();

        // 매도호가
        Map<String, QuoteItem> askMap = new HashMap<>();
        askMap.put("1", new QuoteItem(
                parseStringToLong(body.getAskPrice1()),
                parseStringToLong(body.getAskQty1()),
                parseStringToLong(body.getAskQtyDelta1())
        ));
        askMap.put("2", new QuoteItem(
                parseStringToLong(body.getAskPrice2()),
                parseStringToLong(body.getAskQty2()),
                parseStringToLong(body.getAskQtyDelta2())
        ));
        askMap.put("3", new QuoteItem(
                parseStringToLong(body.getAskPrice3()),
                parseStringToLong(body.getAskQty3()),
                parseStringToLong(body.getAskQtyDelta3())
        ));
        askMap.put("4", new QuoteItem(
                parseStringToLong(body.getAskPrice4()),
                parseStringToLong(body.getAskQty4()),
                parseStringToLong(body.getAskQtyDelta4())
        ));
        askMap.put("5", new QuoteItem(
                parseStringToLong(body.getAskPrice5()),
                parseStringToLong(body.getAskQty5()),
                parseStringToLong(body.getAskQtyDelta5())
        ));
        askMap.put("6", new QuoteItem(
                parseStringToLong(body.getAskPrice6()),
                parseStringToLong(body.getAskQty6()),
                parseStringToLong(body.getAskQtyDelta6())
        ));
        askMap.put("7", new QuoteItem(
                parseStringToLong(body.getAskPrice7()),
                parseStringToLong(body.getAskQty7()),
                parseStringToLong(body.getAskQtyDelta7())
        ));
        askMap.put("8", new QuoteItem(
                parseStringToLong(body.getAskPrice8()),
                parseStringToLong(body.getAskQty8()),
                parseStringToLong(body.getAskQtyDelta8())
        ));
        askMap.put("9", new QuoteItem(
                parseStringToLong(body.getAskPrice9()),
                parseStringToLong(body.getAskQty9()),
                parseStringToLong(body.getAskQtyDelta9())
        ));
        askMap.put("10", new QuoteItem(
                parseStringToLong(body.getAskPrice10()),
                parseStringToLong(body.getAskQty10()),
                parseStringToLong(body.getAskQtyDelta10())
        ));

        // 매수호가
        Map<String, QuoteItem> bidMap = new HashMap<>();
        bidMap.put("1", new QuoteItem(
                parseStringToLong(body.getBidPrice1()),
                parseStringToLong(body.getBidQty1()),
                parseStringToLong(body.getBidQtyDelta1())
        ));
        bidMap.put("2", new QuoteItem(
                parseStringToLong(body.getBidPrice2()),
                parseStringToLong(body.getBidQty2()),
                parseStringToLong(body.getBidQtyDelta2())
        ));
        bidMap.put("3", new QuoteItem(
                parseStringToLong(body.getBidPrice3()),
                parseStringToLong(body.getBidQty3()),
                parseStringToLong(body.getBidQtyDelta3())
        ));
        bidMap.put("4", new QuoteItem(
                parseStringToLong(body.getBidPrice4()),
                parseStringToLong(body.getBidQty4()),
                parseStringToLong(body.getBidQtyDelta4())
        ));
        bidMap.put("5", new QuoteItem(
                parseStringToLong(body.getBidPrice5()),
                parseStringToLong(body.getBidQty5()),
                parseStringToLong(body.getBidQtyDelta5())
        ));
        bidMap.put("6", new QuoteItem(
                parseStringToLong(body.getBidPrice6()),
                parseStringToLong(body.getBidQty6()),
                parseStringToLong(body.getBidQtyDelta6())
        ));
        bidMap.put("7", new QuoteItem(
                parseStringToLong(body.getBidPrice7()),
                parseStringToLong(body.getBidQty7()),
                parseStringToLong(body.getBidQtyDelta7())
        ));
        bidMap.put("8", new QuoteItem(
                parseStringToLong(body.getBidPrice8()),
                parseStringToLong(body.getBidQty8()),
                parseStringToLong(body.getBidQtyDelta8())
        ));
        bidMap.put("9", new QuoteItem(
                parseStringToLong(body.getBidPrice9()),
                parseStringToLong(body.getBidQty9()),
                parseStringToLong(body.getBidQtyDelta9())
        ));
        bidMap.put("10", new QuoteItem(
                parseStringToLong(body.getBidPrice10()),
                parseStringToLong(body.getBidQty10()),
                parseStringToLong(body.getBidQtyDelta10())
        ));

        // 시간 파싱
        Long baseTime = parseTime(body.getTime());

        return new QuoteInfo(body.getStockCode(), baseTime, askMap, bidMap);
    }

    private static Long parseStringToLong(String str) {
        if (str == null || str.trim().isEmpty() || "0".equals(str)) {
            return 0L;
        }
        try {
            return Long.parseLong(str);
        } catch (NumberFormatException e) {
            log.warn("Failed to parse String to Long: {}", str);
            return 0L;
        }
    }

    private static Double parseStringToDouble(String str) {
        if (str == null || str.trim().isEmpty() || "0".equals(str)) {
            return 0.;
        }
        try {
            return Double.parseDouble(str);
        } catch (NumberFormatException e) {
            log.warn("Failed to parse String to Double: {}", str);
            return 0.;
        }
    }

    private static Long parseTime(String timeStr) {
        if (timeStr == null || timeStr.trim().isEmpty()) {
            return System.currentTimeMillis();
        }
        try {
            return System.currentTimeMillis(); // 임시로 현재 시간 반환
        } catch (Exception e) {
            log.warn("Failed to parse time: {}", timeStr);
            return System.currentTimeMillis();
        }
    }
}
