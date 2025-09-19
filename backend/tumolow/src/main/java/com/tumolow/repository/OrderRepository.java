package com.tumolow.repository;

import com.tumolow.entity.Order;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserUserIdAndIsDeletedFalseOrderByCreatedAtDesc(Long userId);

    Optional<Order> findByUserUserIdAndOrderIdAndIsDeletedFalse(Long userId, Long orderId);

    List<Order> findByUserUserIdAndStockCodeAndIsDeletedFalseOrderByCreatedAtDesc(Long userId, String stockCode);
}
