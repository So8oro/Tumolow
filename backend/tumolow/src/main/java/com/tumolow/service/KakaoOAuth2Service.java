package com.tumolow.service;

import com.tumolow.dto.response.LoginResponse;
import com.tumolow.dto.response.UserProfileResponse;
import com.tumolow.jwt.Token;
import jakarta.servlet.http.HttpSession;

public interface KakaoOAuth2Service {

    String buildKakaoAuthorizeUrlAndSaveNonceInSession(HttpSession session);

    LoginResponse exchangeAuthorizationCodeForLoginAndCreateUserIfNeeded(String authorizationCode, HttpSession session);

    Token issueAccessTokenByValidRefreshToken(String refreshTokenValue);

    void softDeleteUserAndRemoveAllRefreshTokens(Long userId);

    UserProfileResponse getUserProfile(Long userId);

    Token issueAccessToken(String token);
}