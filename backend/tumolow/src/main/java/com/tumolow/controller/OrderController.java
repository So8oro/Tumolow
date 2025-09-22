package com.tumolow.controller;

import com.tumolow.annotation.LoginUser;
import com.tumolow.dto.OrderDto;
import com.tumolow.dto.request.AmendOrderRequest;
import com.tumolow.dto.request.PlaceOrderRequest;
import com.tumolow.dto.response.CancelOrderResponse;
import com.tumolow.dto.response.CommonOrderResponse;
import com.tumolow.dto.response.FoundOrderListResponse;
import com.tumolow.dto.response.FoundOrderResponse;
import com.tumolow.service.OrderService;
import java.util.List;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orderService;

    private final long TEMPORARY_COMPETITION_ID = 1L;

    @PostMapping
    public ResponseEntity<CommonOrderResponse> placeOrder(@LoginUser Long userId,
                                                          @RequestBody PlaceOrderRequest request) {
        OrderDto newOrderDto = request.toOrderDto(TEMPORARY_COMPETITION_ID);
        OrderDto result = orderService.createOrder(userId, newOrderDto);
        return ResponseEntity.ok(result.toCommonOrderResponse());
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<FoundOrderResponse> findOneOrder(@LoginUser Long userId,
                                                           @PathVariable Long orderId) {
        OrderDto result = orderService.getOrder(userId, orderId);
        return ResponseEntity.ok(result.toFoundOrderResponse());
    }

    @GetMapping
    public ResponseEntity<FoundOrderListResponse> findAllOrder(@LoginUser Long userId,
                                                               @RequestParam(required = false) String stockCode) {

        List<OrderDto> ordersList;
        if (stockCode == null) {
            ordersList = orderService.getAllOrders(userId);
        } else {
            ordersList = orderService.getOrder(userId, stockCode);
        }
        List<FoundOrderResponse> foundOrderResponses = ordersList.stream()
                .map(OrderDto::toFoundOrderResponse)
                .collect(Collectors.toList());
        FoundOrderListResponse foundOrderListResponse = FoundOrderListResponse.builder()
                .out(foundOrderResponses)
                .build();
        return ResponseEntity.ok(foundOrderListResponse);
    }

    @PutMapping("/{orderId}")
    public ResponseEntity<CommonOrderResponse> amendOrder(@LoginUser Long userId,
                                                          @PathVariable Long orderId,
                                                          @RequestBody AmendOrderRequest request) {
        OrderDto updatedOrder = orderService.updateOrder(userId, orderId, request.getOrderPrice(),
                request.getOrderQty());
        return ResponseEntity.ok(updatedOrder.toCommonOrderResponse());
    }

    @DeleteMapping("/{orderId}")
    public ResponseEntity<CancelOrderResponse> cancelOrder(@LoginUser Long userId,
                                                           @PathVariable Long orderId) {
        OrderDto deletedOrder = orderService.deleteOrder(userId, orderId);
        return ResponseEntity.ok(deletedOrder.toCancelOrderResponse());
    }
}
