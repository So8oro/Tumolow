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

    @Override
    @Transactional
    public void updateHoldingFromExecution(Long userId, String stockCode, long executedQty, long executedPrice, boolean isBuy) {
        validateParams(userId, stockCode);
        if (executedQty <= 0) throw new IllegalArgumentException("executedQty must be positive");
        if (executedPrice <= 0) throw new IllegalArgumentException("executedPrice must be positive");

        Optional<HoldingItem> existing = holdingItemRepository.findByUserIdAndStockCode(userId, stockCode);

        if (!existing.isPresent()) {
            // 기존 보유 없음
            if (isBuy) {
                // 매수: 새로운 보유 생성
                holdingItemRepository.save(HoldingItem.builder()
                        .userId(userId)
                        .stockCode(stockCode)
                        .qty(executedQty)
                        .avgPrice(executedPrice)
                        .build());
            } else {
                // 매도: 공매도는 허용하지 않음
                throw new IllegalStateException("Cannot sell stock not owned");
            }
        } else {
            // 기존 보유 있음
            HoldingItem hi = existing.get();
            long currentQty = hi.getQty();
            long currentAvgPrice = hi.getAvgPrice();

            if (isBuy) {
                // 매수: 수량 증가 및 평균단가 재계산
                long newQty = currentQty + executedQty;
                long newAvgPrice = ((currentQty * currentAvgPrice) + (executedQty * executedPrice)) / newQty;

                holdingItemRepository.save(HoldingItem.builder()
                        .id(hi.getId())
                        .userId(userId)
                        .stockCode(stockCode)
                        .qty(newQty)
                        .avgPrice(newAvgPrice)
                        .build());
            } else {
                // 매도: 수량 감소 (평균단가는 유지)
                if (currentQty < executedQty) {
                    throw new IllegalStateException("Cannot sell more than owned quantity");
                }

                long newQty = currentQty - executedQty;
                if (newQty == 0) {
                    // 전량 매도: 보유 삭제
                    holdingItemRepository.deleteByUserIdAndStockCode(userId, stockCode);
                } else {
                    // 일부 매도: 수량만 감소
                    holdingItemRepository.save(HoldingItem.builder()
                            .id(hi.getId())
                            .userId(userId)
                            .stockCode(stockCode)
                            .qty(newQty)
                            .avgPrice(currentAvgPrice) // 평균단가 유지
                            .build());
                }
            }
        }
    }

    @Override
    @Transactional(readOnly = true)
    public long getHoldingQuantity(Long userId, String stockCode) {
        validateParams(userId, stockCode);

        Optional<HoldingItem> holding = holdingItemRepository.findByUserIdAndStockCode(userId, stockCode);
        return holding.map(HoldingItem::getQty).orElse(0L);
    }

    private void validateParams(Long userId, String stockCode) {
        if (userId == null) throw new IllegalArgumentException("userId is required");
        if (stockCode == null || stockCode.isBlank()) throw new IllegalArgumentException("stockCode is required");
    }
}


