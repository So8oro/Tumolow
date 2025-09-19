package com.tumolow.service;

import static com.tumolow.constants.StockSymbols.ALL_SYMBOLS;

import com.tumolow.dto.OrderDto;
import com.tumolow.entity.Order;
import com.tumolow.entity.User;
import com.tumolow.repository.OrderRepository;
import com.tumolow.service.cashbalance.CashBalanceService;
import java.util.List;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {
    private final OrderRepository orderRepository;
    private final UserService userService;
    private final CashBalanceService cashBalanceService;
    // 무조건 잔액부터 확인 로직 필요함

    @Override
    public OrderDto createOrder(Long userId, OrderDto newOrder) {
        long cash = cashBalanceService.getCashBalance(userId);
        String newStockCode = newOrder.getStockCode();
        long newOrderPrice = newOrder.getOrderPrice();
        long newOrderQty = newOrder.getOrderQty();
        long orderTotPrice = newOrderPrice * newOrderQty;
        if (cash < orderTotPrice) {
            //throw new NotEnoughCashExeption();
            throw new IllegalArgumentException("Not enough cash");
        }
        if (!ALL_SYMBOLS.contains(newStockCode) || newOrderPrice <= 0 || newOrderQty <= 0) {
            throw new IllegalArgumentException("Invalid Order");
        }
        User user = userService.findById(userId);
        Order order = newOrder.toEntity(user);
        Order createdOrder = orderRepository.save(order);
        return createdOrder.toDto();
    }

    @Override
    public OrderDto updateOrder(Long userId, Long orderId, Long newPrice, Long newQty) {
        User user = userService.findById(userId);
        long cash = cashBalanceService.getCashBalance(userId);
        long orderTotPrice = newPrice * newQty;
        if (cash < orderTotPrice) {
            throw new IllegalArgumentException("Not enough cash");
        }
        if (newPrice <= 0 || newQty <= 0) {
            throw new IllegalArgumentException("Invalid Order");
        }

        Order existingOrder = orderRepository.findByUserUserIdAndOrderIdAndIsDeletedFalse(userId, orderId)
                .orElseThrow(() -> new IllegalArgumentException("No such Order"));

        // 기존 주문 삭제
        existingOrder.delete();
        orderRepository.save(existingOrder);

        // 새 주문 생성
        OrderDto newOrder = existingOrder.toDto();
        newOrder.setOrderPrice(newPrice);
        newOrder.setOrderQty(newQty);
        Order savedOrder = orderRepository.save(newOrder.toEntity(user));

        return savedOrder.toDto();
    }

    @Override
    public OrderDto getOrder(Long userId, Long orderId) {
        Order existingOrder = orderRepository.findByUserUserIdAndOrderIdAndIsDeletedFalse(userId, orderId)
                .orElseThrow(() -> new IllegalArgumentException("No such Order"));
        return existingOrder.toDto();
    }

    @Override
    public List<OrderDto> getOrder(Long userId, String stockCode) {
        List<Order> existingOrder = orderRepository.findByUserUserIdAndStockCodeAndIsDeletedFalseOrderByCreatedAtDesc(
                userId, stockCode);
        return existingOrder.stream().map(Order::toDto).collect(Collectors.toList());
    }

    @Override
    public List<OrderDto> getAllOrders(Long userId) {
        List<Order> existingOrder = orderRepository.findByUserUserIdAndIsDeletedFalseOrderByCreatedAtDesc(userId);
        return existingOrder.stream().map(Order::toDto).collect(Collectors.toList());
    }

    @Override
    public OrderDto deleteOrder(Long userId, Long orderId) {
        Order existingOrder = orderRepository.findByUserUserIdAndOrderIdAndIsDeletedFalse(userId, orderId)
                .orElseThrow(() -> new IllegalArgumentException("No such Order"));

        existingOrder.delete();
        Order deletedOrder = orderRepository.save(existingOrder);

        return deletedOrder.toDto();
    }
}
