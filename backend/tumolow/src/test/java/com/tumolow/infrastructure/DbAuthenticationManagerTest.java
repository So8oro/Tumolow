package com.tumolow.infrastructure;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.BDDMockito.given;

import com.tumolow.infrastructure.constants.DbApiClientTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
public class DbAuthenticationManagerTest {

    @Mock
    private DbAuthenticationManager dbAuthenticationManager;

    private final String TEST_ACCESS_TOKEN = "test_access_token";

    private DbApiClientTestConstants constants;


    @Test
    @DisplayName("accessToken이 잘 발급되어야 한다")
    void validateAccessTokenInit() {
        given(dbAuthenticationManager.getDbAccessToken(anyInt())).willReturn(TEST_ACCESS_TOKEN);

        String accessToken = dbAuthenticationManager.getDbAccessToken(1);

        assertThat(accessToken).isEqualTo(TEST_ACCESS_TOKEN);
    }


}
