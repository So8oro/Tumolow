package com.tumolow.interceptor;

import static org.assertj.core.api.Assertions.assertThat;

import com.tumolow.jwt.TokenProvider;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
@DisplayName("WebSocket 인증 인터셉터 통합 테스트")
class WebSocketAuthInterceptorIntegrationTest {

    @Autowired
    private WebSocketAuthInterceptor interceptor;

    @MockBean
    private TokenProvider tokenProvider;

    @Test
    @DisplayName("Spring Context에서 인터셉터가 정상적으로 주입됨")
    void contextLoads() {
        assertThat(interceptor).isNotNull();
    }
}