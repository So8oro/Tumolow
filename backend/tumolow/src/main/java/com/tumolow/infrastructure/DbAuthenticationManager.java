package com.tumolow.infrastructure;

import com.tumolow.dto.external.DbAccessTokenResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.reactive.function.client.WebClient;

@Component
public class DbAuthenticationManager {
    private final String DB_OAUTH_URL = "https://openapi.dbsec.co.kr:8443";
    private final String DB_OAUTH_URI = "/oauth2/token";
    private final Long EXPIRE_PADDING = 100000L;
    private final Long EXPIRES_IN = 86400000L;
    private String accessToken = null;
    private Long accessTokenIssueTime = 0L;

    @Value("${dbsecurity.appkey}")
    private String appKey;

    @Value("${dbsecurity.appsecretkey}")
    private String appSecretKey;

    public String getDbAccessToken() {
        if (!isTokenValid()) {
            refreshToken();
        }
        return accessToken;
    }

    private boolean isTokenValid() {
        return accessToken != null && !isTokenExpired();
    }

    private boolean isTokenExpired() {
        Long currentTime = System.currentTimeMillis();
        return currentTime + EXPIRE_PADDING > accessTokenIssueTime + EXPIRES_IN;
    }

    private void refreshToken() {
        if (accessToken != null) {
            revokeAccessToken();
        }
        getAccessTokenFromDb();
    }

    private void revokeAccessToken() {
        WebClient client = WebClient.builder()
                .baseUrl(DB_OAUTH_URL)
                .build();

        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("appkey", appKey);
        formData.add("appsecretkey", appSecretKey);
        formData.add("token", accessToken);
        formData.add("token_type_hint", "access_token");
        client.post()
                .uri(DB_OAUTH_URI)
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .bodyValue(formData)
                .retrieve()
                .toBodilessEntity()
                .block();
    }

    private void getAccessTokenFromDb() {
        WebClient client = WebClient.builder()
                .baseUrl(DB_OAUTH_URL)
                .build();

        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("appkey", appKey);
        formData.add("appsecretkey", appSecretKey);
        formData.add("grant_type", "client_credentials");
        formData.add("scope", "oob");

        accessToken = client.post()
                .uri(DB_OAUTH_URI)
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .bodyValue(formData)
                .retrieve()
                .bodyToMono(DbAccessTokenResponse.class)  // 파싱메서드로 토큰 추출
                .map(DbAccessTokenResponse::getAccessToken)
                .block();
        accessTokenIssueTime = System.currentTimeMillis();
    }

}
