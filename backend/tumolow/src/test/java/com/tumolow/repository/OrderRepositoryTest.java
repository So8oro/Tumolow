package com.tumolow.repository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tumolow.config.JpaAuditingConfig;
import com.tumolow.entity.Order;
import com.tumolow.entity.User;
import com.tumolow.enums.OrderType;
import com.tumolow.enums.PriceType;
import com.tumolow.enums.Side;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(JpaAuditingConfig.class)
public class OrderRepositoryTest {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    private final String TEST_STOCK_CODE = "000660";
    private final Long TEST_ORDER_PRICE = 1000L;
    private final Long TEST_ORDER_QTY = 1L;
    private final Long TEST_COMPETITION_ID = 1L;
    private final String TEST_USER_SUB = "test-sub";
    private final String TEST_USER_NICKNAME = "test-nickname";

    @Test
    @DisplayName("주문 생성 및 조회 테스트")
    void save_and_find() {
        // given
        User user = createTestUser();
        Order order = createTestOrder(user);

        // when & then
        Order savedOrder = orderRepository.save(order);
        assertThat(savedOrder).isNotNull();
        Optional<Order> foundOrder = orderRepository.findById(savedOrder.getOrderId());
        assertTrue(foundOrder.isPresent());
        assertThat(foundOrder.get()).isEqualTo(savedOrder);
    }

    @Test
    @DisplayName("주문 삭제 및 조회 테스트")
    void delete_and_find() {
        // given
        User user = createTestUser();
        Order order = createTestOrder(user);

        // when
        Order savedOrder = orderRepository.save(order);
        savedOrder.delete();
        Order deletedOrder = orderRepository.save(savedOrder);

        // then
        assertTrue(deletedOrder.getIsDeleted());
        assertThat(deletedOrder.getOrderId()).isEqualTo(savedOrder.getOrderId());
        Optional<Order> foundOrder = orderRepository.findByUserUserIdAndOrderIdAndIsDeletedFalse(
                user.getUserId(),
                deletedOrder.getOrderId());
        assertFalse(foundOrder.isPresent());
    }

    // ==== helper ====
    private User createTestUser() {
        userRepository.save(new User(TEST_USER_SUB, TEST_USER_NICKNAME));
        return userRepository.findBySubAndDeletedFalse(TEST_USER_SUB).get();
    }

    private Order createTestOrder(User user) {
        return Order.builder()
                .side(Side.BUY)
                .orderType(OrderType.NORMAL)
                .priceType(PriceType.LIMIT)
                .orderPrice(TEST_ORDER_PRICE)
                .orderQty(TEST_ORDER_QTY)
                .user(user)
                .stockCode(TEST_STOCK_CODE)
                .competitionId(TEST_COMPETITION_ID)
                .build();
    }
}
