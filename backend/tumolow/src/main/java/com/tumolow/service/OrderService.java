package com.tumolow.service;

import com.tumolow.dto.OrderDto;
import java.util.List;

public interface OrderService {
    OrderDto createOrder(Long userId, OrderDto newOrder);

    OrderDto updateOrder(Long userId, Long orderId, Long newPrice, Long newQty);

    OrderDto getOrder(Long userId, Long orderId);

    List<OrderDto> getOrder(Long userId, String stockCode);

    List<OrderDto> getAllOrders(Long userId);

    OrderDto deleteOrder(Long userId, Long orderId);
}
