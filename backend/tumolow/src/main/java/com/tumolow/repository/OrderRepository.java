package com.tumolow.repository;

import com.tumolow.entity.Order;
import com.tumolow.enums.OrderStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserUserIdAndIsDeletedFalseOrderByOrderIdDesc(Long userId);

    Optional<Order> findByUserUserIdAndOrderIdAndIsDeletedFalse(Long userId, Long orderId);

    List<Order> findByUserUserIdAndStockCodeAndIsDeletedFalseOrderByOrderIdDesc(Long userId, String stockCode);

    List<Order> findByStatusAndIsDeletedFalse(OrderStatus status);
}
