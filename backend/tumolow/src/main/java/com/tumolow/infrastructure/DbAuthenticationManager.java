package com.tumolow.infrastructure;

import com.tumolow.dto.external.DbAccessTokenResponse;
import com.tumolow.entity.AccessToken;
import com.tumolow.repository.AccessTokenRepository;
import jakarta.annotation.PostConstruct;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.reactive.function.client.WebClient;

@Component
@RequiredArgsConstructor
public class DbAuthenticationManager {
    private final String DB_OAUTH_URL = "https://openapi.dbsec.co.kr:8443";
    private final String DB_OAUTH_URI = "/oauth2/token";
    private final Long EXPIRE_PADDING = 100000L;
    private final Long EXPIRES_IN = 86400000L;

    @Value("${dbsecurity.appkey1:}")
    private String appKey1;

    @Value("${dbsecurity.appkey2:}")
    private String appKey2;

    @Value("${dbsecurity.appkey3:}")
    private String appKey3;

    @Value("${dbsecurity.appkey4:}")
    private String appKey4;

    @Value("${dbsecurity.appsecretkey1:}")
    private String appSecretKey1;

    @Value("${dbsecurity.appsecretkey2:}")
    private String appSecretKey2;

    @Value("${dbsecurity.appsecretkey3:}")
    private String appSecretKey3;

    @Value("${dbsecurity.appsecretkey4:}")
    private String appSecretKey4;

    private List<String> appKeys;
    private List<String> appSecretKeys;
    private List<String> accessTokens = List.of("", "", "", "");
    private List<Long> tokenIssuedAt = List.of(0L, 0L, 0L, 0L);
    private final AccessTokenRepository accessTokenRepository;

    @PostConstruct
    void init() {
        //appKeys = List.of(appKey1, appKey2, appKey3, appKey4);
        //appSecretKeys = List.of(appSecretKey1, appSecretKey2, appSecretKey3, appSecretKey4);
    }

    public String getDbAccessToken(int groupId) {
//        if (!isTokenValid(groupId)) {
//            refreshToken(groupId);
//        }
//        return accessTokens.get(groupId);
        AccessToken found = accessTokenRepository.findById((long) groupId)
                .orElseThrow(() -> new RuntimeException("AccessToken not in DB"));

        return found.getToken();
    }

    private boolean isTokenValid(int groupId) {
        return accessTokens.get(groupId) != null &&
                !accessTokens.get(groupId).isBlank() &&
                !isTokenExpired(groupId);
    }

    private boolean isTokenExpired(int groupId) {
        Long currentTime = System.currentTimeMillis();
        return currentTime + EXPIRE_PADDING > tokenIssuedAt.get(groupId) + EXPIRES_IN;
    }

    private void refreshToken(int groupId) {
        if (accessTokens.get(groupId) != null) {
            revokeAccessToken(groupId);
        }
        getAccessTokenFromDb(groupId);
    }

    private void revokeAccessToken(int groupId) {
        WebClient client = WebClient.builder()
                .baseUrl(DB_OAUTH_URL)
                .build();

        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("appkey", appKeys.get(groupId));
        formData.add("appsecretkey", appSecretKeys.get(groupId));
        formData.add("token", accessTokens.get(groupId));
        formData.add("token_type_hint", "access_token");
        client.post()
                .uri(DB_OAUTH_URI)
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .bodyValue(formData)
                .retrieve()
                .toBodilessEntity()
                .block();
    }

    private void getAccessTokenFromDb(int groupId) {
        WebClient client = WebClient.builder()
                .baseUrl(DB_OAUTH_URL)
                .build();

        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("appkey", appKeys.get(groupId));
        formData.add("appsecretkey", appSecretKeys.get(groupId));
        formData.add("grant_type", "client_credentials");
        formData.add("scope", "oob");

        accessTokens.set(groupId, client.post()
                .uri(DB_OAUTH_URI)
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .bodyValue(formData)
                .retrieve()
                .bodyToMono(DbAccessTokenResponse.class)  // 파싱메서드로 토큰 추출
                .map(DbAccessTokenResponse::getAccessToken)
                .block());
        tokenIssuedAt.set(groupId, System.currentTimeMillis());
    }

}
