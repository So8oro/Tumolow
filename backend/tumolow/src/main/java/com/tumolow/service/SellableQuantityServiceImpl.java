package com.tumolow.service;

import com.tumolow.entity.HoldingItem;
import com.tumolow.repository.HoldingItemRepository;
import jakarta.annotation.PostConstruct;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * SellableQuantityServiceImpl
 * <p>
 * 매도 가능 수량을 메모리에서 관리하는 서비스 구현체
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SellableQuantityServiceImpl implements SellableQuantityService {

    private final HoldingItemRepository holdingItemRepository;

    // 사용자별, 종목별 매도 가능 수량을 저장하는 맵
    // 키: "userId:stockCode", 값: 매도 가능 수량
    private final ConcurrentHashMap<String, Long> sellableQuantityMap = new ConcurrentHashMap<>();

    @PostConstruct
    public void init() {
        log.info("Initializing sellable quantities for all users...");
        initializeAllSellableQuantities();
        log.info("Sellable quantities initialization completed");
    }

    @Override
    public long getSellableQuantity(Long userId, String stockCode) {
        validateParams(userId, stockCode);

        String key = generateKey(userId, stockCode);
        Long quantity = sellableQuantityMap.get(key);

        if (quantity == null) {
            // 해당 유저의 정보가 없으면 초기화
            log.debug("Sellable quantity not found for user {} stock {}, initializing...", userId, stockCode);
            initializeUserSellableQuantity(userId);
            quantity = sellableQuantityMap.get(key);
            if (quantity == null) {
                quantity = 0L;
            }
        }

        return quantity;
    }

    @Override
    public void addSellableQuantity(Long userId, String stockCode, long quantity) {
        validateParams(userId, stockCode);
        if (quantity <= 0) {
            log.warn("Attempted to add non-positive quantity: {}", quantity);
            return;
        }

        String key = generateKey(userId, stockCode);

        synchronized (this) {
            Long currentQuantity = sellableQuantityMap.get(key);
            if (currentQuantity == null) {
                currentQuantity = 0L;
            }
            long newQuantity = currentQuantity + quantity;
            sellableQuantityMap.put(key, newQuantity);
            log.debug("Added {} to sellable quantity for user {} stock {}: {} -> {}",
                    quantity, userId, stockCode, currentQuantity, newQuantity);
        }
    }

    @Override
    public boolean reduceSellableQuantity(Long userId, String stockCode, long quantity) {
        validateParams(userId, stockCode);
        if (quantity <= 0) {
            log.warn("Attempted to reduce non-positive quantity: {}", quantity);
            return false;
        }

        String key = generateKey(userId, stockCode);

        synchronized (this) {
            Long currentQuantity = sellableQuantityMap.get(key);
            if (currentQuantity == null) {
                // 정보가 없으면 초기화 후 다시 시도
                initializeUserSellableQuantity(userId);
                currentQuantity = sellableQuantityMap.get(key);
                if (currentQuantity == null) {
                    currentQuantity = 0L;
                }
            }

            if (currentQuantity < quantity) {
                log.warn("Insufficient sellable quantity for user {} stock {}: requested {}, available {}",
                        userId, stockCode, quantity, currentQuantity);
                return false;
            }

            long newQuantity = currentQuantity - quantity;
            sellableQuantityMap.put(key, newQuantity);
            log.debug("Reduced {} from sellable quantity for user {} stock {}: {} -> {}",
                    quantity, userId, stockCode, currentQuantity, newQuantity);
            return true;
        }
    }

    @Override
    public void initializeUserSellableQuantity(Long userId) {
        validateUserId(userId);

        List<HoldingItem> userHoldings = holdingItemRepository.findAllByUserId(userId);

        for (HoldingItem holding : userHoldings) {
            String key = generateKey(userId, holding.getStockCode());
            sellableQuantityMap.put(key, holding.getQty());
            log.debug("Initialized sellable quantity for user {} stock {}: {}",
                    userId, holding.getStockCode(), holding.getQty());
        }

        log.info("Initialized sellable quantities for user {}: {} holdings", userId, userHoldings.size());
    }

    @Override
    public void initializeAllSellableQuantities() {
        sellableQuantityMap.clear();

        List<HoldingItem> allHoldings = holdingItemRepository.findAll();

        for (HoldingItem holding : allHoldings) {
            String key = generateKey(holding.getUserId(), holding.getStockCode());
            sellableQuantityMap.put(key, holding.getQty());
        }

        log.info("Initialized sellable quantities for all users: {} total holdings", allHoldings.size());
    }

    private String generateKey(Long userId, String stockCode) {
        return userId + ":" + stockCode;
    }

    private void validateParams(Long userId, String stockCode) {
        validateUserId(userId);
        if (stockCode == null || stockCode.isBlank()) {
            throw new IllegalArgumentException("stockCode is required");
        }
    }

    private void validateUserId(Long userId) {
        if (userId == null) {
            throw new IllegalArgumentException("userId is required");
        }
    }
}