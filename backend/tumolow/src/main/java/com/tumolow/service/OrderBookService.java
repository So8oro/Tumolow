package com.tumolow.service;

import com.tumolow.component.OrderBook;
import com.tumolow.entity.Order;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderBookService {

    // 종목별 주문북 관리
    private final Map<String, OrderBook> orderBooks = new ConcurrentHashMap<>();

    /**
     * 주문 추가
     */
    public void addOrder(Order order) {
        String stockCode = order.getStockCode();
        OrderBook orderBook = getOrCreateOrderBook(stockCode);
        orderBook.addOrder(order);

        Long userId = order.getUser().getUserId();
        log.debug("Order added to book: {} {} {}@{} (User: {})",
                stockCode, order.getSide(), order.getOrderQty(), order.getOrderPrice(), userId);
    }

    /**
     * 주문 취소
     */
    public boolean cancelOrder(String stockCode, Long orderId) {
        OrderBook orderBook = orderBooks.get(stockCode);
        if (orderBook == null) {
            return false;
        }

        boolean removed = orderBook.removeOrder(orderId);

        log.debug("Order {} removal from {}: {}", orderId, stockCode, removed);
        return removed;
    }

    /**
     * 지정가 매칭 (체결가 기준)
     */
    public List<Order> findMatchingOrdersAtPrice(String stockCode, Long price) {
        OrderBook orderBook = orderBooks.get(stockCode);
        if (orderBook == null) {
            return List.of();
        }

        List<Order> matchedOrders = orderBook.findAndRemoveOrdersAtPrice(price);

        log.debug("Found {} matching orders at price {} for {}",
                matchedOrders.size(), price, stockCode);

        return matchedOrders;
    }

    /**
     * 시장가 주문들 조회만 (제거하지 않음)
     */
    public List<Order> findMarketOrdersOnly(String stockCode, boolean isBuyOrder) {
        OrderBook orderBook = orderBooks.get(stockCode);
        if (orderBook == null) {
            return List.of();
        }

        List<Order> marketOrders = orderBook.findMarketOrdersOnly(isBuyOrder);

        log.debug("Found {} market orders ({}) for {} (query only)",
                marketOrders.size(), isBuyOrder ? "BUY" : "SELL", stockCode);

        return marketOrders;
    }

    /**
     * 시장가 주문들 조회 및 제거
     */
    public List<Order> findMarketOrders(String stockCode, boolean isBuyOrder) {
        OrderBook orderBook = orderBooks.get(stockCode);
        if (orderBook == null) {
            return List.of();
        }

        List<Order> marketOrders = orderBook.findAndRemoveMarketOrders(isBuyOrder);

        log.debug("Found {} market orders ({}) for {}",
                marketOrders.size(), isBuyOrder ? "BUY" : "SELL", stockCode);

        return marketOrders;
    }

    /**
     * 지정가 매칭 (호가 기준)
     */
    public List<Order> findMatchingOrdersForMarketPrice(String stockCode, Long price, boolean isBuyOrder) {
        OrderBook orderBook = orderBooks.get(stockCode);
        if (orderBook == null) {
            return List.of();
        }

        List<Order> matchedOrders = orderBook.findAndRemoveMatchingOrders(price, isBuyOrder);

        log.debug("Found {} matching orders for market price {} ({}) for {}",
                matchedOrders.size(), price, isBuyOrder ? "BUY" : "SELL", stockCode);

        return matchedOrders;
    }

    /**
     * 특정 가격 이상의 매수 지정가 주문들 조회 및 제거
     */
    public List<Order> findBuyOrdersAbovePrice(String stockCode, Long minPrice) {
        OrderBook orderBook = orderBooks.get(stockCode);
        if (orderBook == null) {
            return List.of();
        }

        List<Order> matchedOrders = orderBook.findAndRemoveBuyOrdersAbovePrice(minPrice);

        log.debug("Found {} buy orders above price {} for {}",
                matchedOrders.size(), minPrice, stockCode);

        return matchedOrders;
    }

    /**
     * 특정 가격 이하의 매도 지정가 주문들 조회 및 제거
     */
    public List<Order> findSellOrdersBelowPrice(String stockCode, Long maxPrice) {
        OrderBook orderBook = orderBooks.get(stockCode);
        if (orderBook == null) {
            return List.of();
        }

        List<Order> matchedOrders = orderBook.findAndRemoveSellOrdersBelowPrice(maxPrice);

        log.debug("Found {} sell orders below price {} for {}",
                matchedOrders.size(), maxPrice, stockCode);

        return matchedOrders;
    }

    /**
     * 주문 존재 여부 확인
     */
    public boolean hasOrder(String stockCode, Long orderId) {
        OrderBook orderBook = orderBooks.get(stockCode);
        return orderBook != null && orderBook.hasOrder(orderId);
    }

    /**
     * 종목별 주문북 생성 또는 조회
     */
    private OrderBook getOrCreateOrderBook(String stockCode) {
        return orderBooks.computeIfAbsent(stockCode, OrderBook::new);
    }
}