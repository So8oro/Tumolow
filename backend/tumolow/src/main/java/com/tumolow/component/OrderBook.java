package com.tumolow.component;

import com.tumolow.entity.Order;
import com.tumolow.enums.PriceType;
import com.tumolow.enums.Side;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Iterator;
import java.util.LinkedList;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.TreeMap;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;
import lombok.extern.slf4j.Slf4j;

@Slf4j
public class OrderBook {
    private final String stockCode;

    private final TreeMap<Long, Queue<Order>> buyOrders = new TreeMap<>(Collections.reverseOrder()); // 매수 내림차순

    private final TreeMap<Long, Queue<Order>> sellOrders = new TreeMap<>(); // 매도 오름차순

    // 동시성 제어
    private final ReadWriteLock lock = new ReentrantReadWriteLock();

    // 주문 ID로 빠른 조회
    private final Map<Long, Order> orderIndex = new ConcurrentHashMap<>();

    public OrderBook(String stockCode) {
        this.stockCode = stockCode;
    }

    /**
     * 주문 추가
     */
    public void addOrder(Order order) {
        lock.writeLock().lock();
        try {
            TreeMap<Long, Queue<Order>> targetOrders = order.getSide() == Side.BUY ? buyOrders : sellOrders;

            // 시장가 주문 - 매수: Long.MAX_VALUE, 매도: 0L
            Long orderPrice = order.getOrderPrice();
            if (order.getPriceType() == PriceType.MARKET) {
                orderPrice = order.getSide() == Side.BUY ? Long.MAX_VALUE : 0L;
            }

            targetOrders.computeIfAbsent(orderPrice, k -> new LinkedList<>()).offer(order);
            orderIndex.put(order.getOrderId(), order);

            log.debug("Order added: {} {} {}@{} ({})", stockCode, order.getSide(), order.getOrderQty(),
                    order.getOrderPrice(), order.getPriceType());
        } finally {
            lock.writeLock().unlock();
        }
    }

    /**
     * 주문 제거
     */
    public boolean removeOrder(Long orderId) {
        lock.writeLock().lock();
        try {
            Order order = orderIndex.remove(orderId);
            if (order == null) {
                return false;
            }

            TreeMap<Long, Queue<Order>> targetOrders = order.getSide() == Side.BUY ? buyOrders : sellOrders;
            Queue<Order> priceQueue = targetOrders.get(order.getOrderPrice());

            if (priceQueue != null) {
                boolean removed = priceQueue.remove(order);
                if (priceQueue.isEmpty()) {
                    targetOrders.remove(order.getOrderPrice());
                }
                return removed;
            }

            return false;
        } finally {
            lock.writeLock().unlock();
        }
    }

    /**
     * 시장가 주문들 조회만 (제거하지 않음)
     */
    public List<Order> findMarketOrdersOnly(boolean isBuyOrder) {
        lock.readLock().lock();
        try {
            List<Order> marketOrders = new ArrayList<>();
            TreeMap<Long, Queue<Order>> targetOrders = isBuyOrder ? buyOrders : sellOrders;

            // 시장가는 특별한 가격값으로 저장됨 (매수: Long.MAX_VALUE, 매도: 0L)
            Long marketPrice = isBuyOrder ? Long.MAX_VALUE : 0L;
            Queue<Order> marketQueue = targetOrders.get(marketPrice);

            if (marketQueue != null) {
                marketOrders.addAll(marketQueue);
            }

            return marketOrders;
        } finally {
            lock.readLock().unlock();
        }
    }

    /**
     * 시장가 주문들 조회 및 제거
     */
    public List<Order> findAndRemoveMarketOrders(boolean isBuyOrder) {
        lock.writeLock().lock();
        try {
            List<Order> marketOrders = new ArrayList<>();
            TreeMap<Long, Queue<Order>> targetOrders = isBuyOrder ? buyOrders : sellOrders;

            // 시장가는 특별한 가격값으로 저장됨 (매수: Long.MAX_VALUE, 매도: 0L)
            Long marketPrice = isBuyOrder ? Long.MAX_VALUE : 0L;
            Queue<Order> marketQueue = targetOrders.remove(marketPrice);

            if (marketQueue != null) {
                while (!marketQueue.isEmpty()) {
                    Order order = marketQueue.poll();
                    orderIndex.remove(order.getOrderId());
                    marketOrders.add(order);
                }
            }

            return marketOrders;
        } finally {
            lock.writeLock().unlock();
        }
    }

    /**
     * 지정가 매칭 가능한 주문들 조회 및 제거
     */
    public List<Order> findAndRemoveMatchingOrders(Long price, boolean isBuyOrder) {
        lock.writeLock().lock();
        try {
            List<Order> matchingOrders = new ArrayList<>();
            TreeMap<Long, Queue<Order>> targetOrders = isBuyOrder ? sellOrders : buyOrders;

            Iterator<Map.Entry<Long, Queue<Order>>> iterator = targetOrders.entrySet().iterator();

            while (iterator.hasNext()) {
                Map.Entry<Long, Queue<Order>> entry = iterator.next();
                Long orderPrice = entry.getKey();

                // 매수 주문: 매도 호가가 주문가 이하인 경우 매칭
                // 매도 주문: 매수 호가가 주문가 이상인 경우 매칭
                boolean canMatch = isBuyOrder ? orderPrice <= price : orderPrice >= price;

                if (!canMatch) {
                    break; // TreeMap 정렬 특성상 더 이상 매칭 불가
                }

                Queue<Order> priceQueue = entry.getValue();
                while (!priceQueue.isEmpty()) {
                    Order matchedOrder = priceQueue.poll();
                    orderIndex.remove(matchedOrder.getOrderId());
                    matchingOrders.add(matchedOrder);
                }

                iterator.remove();
            }

            return matchingOrders;
        } finally {
            lock.writeLock().unlock();
        }
    }

    /**
     * 특정 가격의 주문들 조회 및 제거 (체결가 일치)
     */
    public List<Order> findAndRemoveOrdersAtPrice(Long price) {
        lock.writeLock().lock();
        try {
            List<Order> orders = new ArrayList<>();

            // 매수 주문 확인
            Queue<Order> buyQueue = buyOrders.remove(price);
            if (buyQueue != null) {
                while (!buyQueue.isEmpty()) {
                    Order order = buyQueue.poll();
                    orderIndex.remove(order.getOrderId());
                    orders.add(order);
                }
            }

            // 매도 주문 확인
            Queue<Order> sellQueue = sellOrders.remove(price);
            if (sellQueue != null) {
                while (!sellQueue.isEmpty()) {
                    Order order = sellQueue.poll();
                    orderIndex.remove(order.getOrderId());
                    orders.add(order);
                }
            }

            return orders;
        } finally {
            lock.writeLock().unlock();
        }
    }

    /**
     * 특정 가격 이상의 매수 주문들 조회 및 제거
     */
    public List<Order> findAndRemoveBuyOrdersAbovePrice(Long minPrice) {
        lock.writeLock().lock();
        try {
            List<Order> matchingOrders = new ArrayList<>();

            Iterator<Map.Entry<Long, Queue<Order>>> iterator = buyOrders.entrySet().iterator();

            while (iterator.hasNext()) {
                Map.Entry<Long, Queue<Order>> entry = iterator.next();
                Long orderPrice = entry.getKey();

                // 시장가는 제외 (Long.MAX_VALUE)
                if (orderPrice.equals(Long.MAX_VALUE)) {
                    continue;
                }

                // 매수 주문 가격이 최저 매도 호가 이상인 경우 매칭
                if (orderPrice >= minPrice) {
                    Queue<Order> priceQueue = entry.getValue();
                    while (!priceQueue.isEmpty()) {
                        Order matchedOrder = priceQueue.poll();
                        orderIndex.remove(matchedOrder.getOrderId());
                        matchingOrders.add(matchedOrder);
                    }
                    iterator.remove();
                }
            }

            return matchingOrders;
        } finally {
            lock.writeLock().unlock();
        }
    }

    /**
     * 특정 가격 이하의 매도 주문들 조회 및 제거
     */
    public List<Order> findAndRemoveSellOrdersBelowPrice(Long maxPrice) {
        lock.writeLock().lock();
        try {
            List<Order> matchingOrders = new ArrayList<>();

            Iterator<Map.Entry<Long, Queue<Order>>> iterator = sellOrders.entrySet().iterator();

            while (iterator.hasNext()) {
                Map.Entry<Long, Queue<Order>> entry = iterator.next();
                Long orderPrice = entry.getKey();

                // 시장가는 제외 (0L)
                if (orderPrice.equals(0L)) {
                    continue;
                }

                // 매도 주문 가격이 최고 매수 호가 이하인 경우 매칭
                if (orderPrice <= maxPrice) {
                    Queue<Order> priceQueue = entry.getValue();
                    while (!priceQueue.isEmpty()) {
                        Order matchedOrder = priceQueue.poll();
                        orderIndex.remove(matchedOrder.getOrderId());
                        matchingOrders.add(matchedOrder);
                    }
                    iterator.remove();
                } else {
                    // TreeMap이 오름차순 정렬되어 있으므로, 현재 가격이 maxPrice보다 크면 더 이상 체크할 필요 없음
                    break;
                }
            }

            return matchingOrders;
        } finally {
            lock.writeLock().unlock();
        }
    }

    public String getStockCode() {
        return stockCode;
    }

    public boolean hasOrder(Long orderId) {
        return orderIndex.containsKey(orderId);
    }

    public int getOrderCount() {
        lock.readLock().lock();
        try {
            return orderIndex.size();
        } finally {
            lock.readLock().unlock();
        }
    }
}