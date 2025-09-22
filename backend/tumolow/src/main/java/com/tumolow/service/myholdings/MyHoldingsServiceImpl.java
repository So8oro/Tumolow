package com.tumolow.service.myholdings;

import com.tumolow.dto.StockInfo;
import com.tumolow.dto.response.my.MyHoldingsItem;
import com.tumolow.dto.response.my.MyHoldingsOutResponse;
import com.tumolow.entity.HoldingItem;
import com.tumolow.repository.HoldingItemRepository;
import com.tumolow.service.StockInfoService;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * MyHoldingsServiceImpl
 *
 * - 보유 종목 조회 및 내부 조작 메서드 구현체입니다.
 */
@Service
@RequiredArgsConstructor
public class MyHoldingsServiceImpl implements MyHoldingsService {

    private final HoldingItemRepository holdingItemRepository;
    private final StockInfoService stockInfoService;

    @Override
    @Transactional(readOnly = true)
    public MyHoldingsOutResponse getHoldings(Long userId) {
        List<HoldingItem> items = holdingItemRepository.findAllByUserId(userId);
        if (items.isEmpty()) {
            return new MyHoldingsOutResponse(List.of());
        }

        List<MyHoldingsItem> outItems = new ArrayList<>();
        for (HoldingItem hi : items) {
            Long price = 0L; // 현재가 미존재 시 0으로 반환
            Optional<StockInfo> opt = stockInfoService.getStockInfo(hi.getStockCode());
            if (opt.isPresent()) {
                StockInfo si = opt.get();
                price = si.getPrice();
            }
            outItems.add(new MyHoldingsItem(
                    hi.getStockCode(),
                    price,
                    hi.getAvgPrice(),
                    hi.getQty()
            ));
        }

        return new MyHoldingsOutResponse(outItems);
    }

    @Override
    @Transactional
    public void upsertHolding(Long userId, String stockCode, long qty, long avgPrice) {
        validateParams(userId, stockCode);
        if (qty < 0 || avgPrice < 0) {
            throw new IllegalArgumentException("qty/avgPrice must be non-negative");
        }
        // 정책: 보유 수량이 0이면 자동 삭제 (멱등)
        if (qty == 0) {
            holdingItemRepository.deleteByUserIdAndStockCode(userId, stockCode);
            return;
        }
        Optional<HoldingItem> existing = holdingItemRepository.findByUserIdAndStockCode(userId, stockCode);
        if (existing.isPresent()) {
            HoldingItem hi = existing.get();
            HoldingItem updated = HoldingItem.builder()
                    .id(hi.getId())
                    .userId(userId)
                    .stockCode(stockCode)
                    .qty(qty)
                    .avgPrice(avgPrice)
                    .build();
            holdingItemRepository.save(updated);
        } else {
            holdingItemRepository.save(HoldingItem.builder()
                    .userId(userId)
                    .stockCode(stockCode)
                    .qty(qty)
                    .avgPrice(avgPrice)
                    .build());
        }
    }

    @Override
    @Transactional
    public void updateAveragePrice(Long userId, String stockCode, long avgPrice) {
        validateParams(userId, stockCode);
        if (avgPrice < 0) throw new IllegalArgumentException("avgPrice must be non-negative");
        HoldingItem hi = holdingItemRepository.findByUserIdAndStockCode(userId, stockCode)
                .orElseThrow(() -> new IllegalArgumentException("holding not found"));
        holdingItemRepository.save(HoldingItem.builder()
                .id(hi.getId())
                .userId(userId)
                .stockCode(stockCode)
                .qty(hi.getQty())
                .avgPrice(avgPrice)
                .build());
    }

    @Override
    @Transactional
    public void updateQuantity(Long userId, String stockCode, long qty) {
        validateParams(userId, stockCode);
        if (qty < 0) throw new IllegalArgumentException("qty must be non-negative");
        HoldingItem hi = holdingItemRepository.findByUserIdAndStockCode(userId, stockCode)
                .orElseThrow(() -> new IllegalArgumentException("holding not found"));
        if (qty == 0) {
            holdingItemRepository.deleteByUserIdAndStockCode(userId, stockCode);
            return;
        }
        holdingItemRepository.save(HoldingItem.builder()
                .id(hi.getId())
                .userId(userId)
                .stockCode(stockCode)
                .qty(qty)
                .avgPrice(hi.getAvgPrice())
                .build());
    }

    @Override
    @Transactional
    public void adjustHolding(Long userId, String stockCode, long qtyDelta, Long newAvgPrice) {
        validateParams(userId, stockCode);
        HoldingItem hi = holdingItemRepository.findByUserIdAndStockCode(userId, stockCode)
                .orElseThrow(() -> new IllegalArgumentException("holding not found"));
        long newQty = hi.getQty() + qtyDelta;
        if (newQty < 0) throw new IllegalArgumentException("result qty must be non-negative");
        if (newQty == 0) {
            holdingItemRepository.deleteByUserIdAndStockCode(userId, stockCode);
            return;
        }
        long appliedAvg = (newAvgPrice != null) ? newAvgPrice : hi.getAvgPrice();
        if (appliedAvg < 0) throw new IllegalArgumentException("avgPrice must be non-negative");
        holdingItemRepository.save(HoldingItem.builder()
                .id(hi.getId())
                .userId(userId)
                .stockCode(stockCode)
                .qty(newQty)
                .avgPrice(appliedAvg)
                .build());
    }

    @Override
    @Transactional
    public void removeHolding(Long userId, String stockCode) {
        validateParams(userId, stockCode);
        holdingItemRepository.deleteByUserIdAndStockCode(userId, stockCode);
    }

    private void validateParams(Long userId, String stockCode) {
        if (userId == null) throw new IllegalArgumentException("userId is required");
        if (stockCode == null || stockCode.isBlank()) throw new IllegalArgumentException("stockCode is required");
    }
}


