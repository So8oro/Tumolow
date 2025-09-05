package com.tumolow.util;

import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import jakarta.servlet.http.HttpSession;
import java.text.ParseException;
import java.util.Date;
import java.util.List;
import java.util.Objects;
import lombok.extern.slf4j.Slf4j;

@Slf4j
public class IdTokenValidator {

    private static final String ISSUER = "https://kauth.kakao.com";
    private static final int IAT_LEEWAY = 60_000; // 1분

    /**
     * id_token 안에서 sub (고유 사용자 ID) 추출
     *
     * @param idToken JWT 형식의 id_token 문자열
     * @return sub 값 (사용자 고유 ID)
     * @throws RuntimeException 추출 실패 시 예외 발생
     */
    public static String getSub(String idToken) {
        try {
            return parseClaims(idToken).getSubject();
        } catch (Exception e) {
            throw new RuntimeException("id_token에서 sub를 추출하지 못했습니다", e);
        }
    }

    /**
     * OIDC 필수 클레임(iss, aud, exp, iat, nonce) 완전 검증
     *
     * @param idToken          검증할 JWT id_token
     * @param session          HttpSession (nonce 확인용)
     * @param expectedClientId 클라이언트 ID (aud 검증용)
     * @return 모든 필수 클레임이 정상일 경우 true, 아니면 false
     */
    public static boolean validateIdTokenClaims(String idToken, HttpSession session, String expectedClientId) {
        try {
            JWTClaimsSet c = parseClaims(idToken);

            if (!isNonceValid(c, session)) {
                log.warn("ID_TOKEN_VERIFY_FAIL: nonce mismatch. expected(session)={}, actual(token)={}",
                        NonceUtil.getNonce(session));
                return false;
            }
            if (!isIssuerValid(c)) {
                log.warn("ID_TOKEN_VERIFY_FAIL: bad iss. expected={}, actual={}", ISSUER, c.getIssuer());
                return false;
            }
            if (!isAudienceValid(c, expectedClientId)) {
                log.warn("ID_TOKEN_VERIFY_FAIL: bad aud. expected={}, actual={}", expectedClientId, c.getAudience());
                return false;
            }
            if (!isExpirationValid(c)) {
                log.warn("ID_TOKEN_VERIFY_FAIL: expired. exp={}, now={}", c.getExpirationTime(), new Date());
                return false;
            }
            if (!isIssuedAtValid(c)) {
                log.warn("ID_TOKEN_VERIFY_FAIL: bad iat. iat={}, now={}", c.getIssueTime(), new Date());
                return false;
            }

            log.info("ID_TOKEN_VERIFY_OK: iss={}, aud={}, sub={}", c.getIssuer(), c.getAudience(), c.getSubject());
            return true;

        } catch (Exception e) {
            log.error("ID_TOKEN_VERIFY_ERROR", e);
            return false;
        }
    }

    private static JWTClaimsSet parseClaims(String idToken) throws Exception {
        SignedJWT signedJWT = SignedJWT.parse(idToken);
        return signedJWT.getJWTClaimsSet();
    }

    private static boolean isNonceValid(JWTClaimsSet claims, HttpSession session) throws ParseException {
        String nonceInIdToken = claims.getStringClaim("nonce");
        String storedNonce = NonceUtil.getNonce(session);
        log.info("id_token nonce = {}, session nonce = {}", nonceInIdToken, storedNonce);
        return Objects.equals(storedNonce, nonceInIdToken);
    }

    private static boolean isIssuerValid(JWTClaimsSet claims) {
        return ISSUER.equals(claims.getIssuer());
    }

    private static boolean isAudienceValid(JWTClaimsSet claims, String expectedClientId) {
        Object audClaim = claims.getClaim("aud");

        if (audClaim == null) {
            return false;
        }
        if (audClaim instanceof String) {
            return expectedClientId.equals(audClaim);
        }
        if (audClaim instanceof List<?>) {
            return ((List<?>) audClaim).contains(expectedClientId);
        }

        // aud 클레임 타입 불일치
        return false;
    }

    private static boolean isExpirationValid(JWTClaimsSet claims) {
        Date exp = claims.getExpirationTime();
        return exp != null && new Date().before(exp);
    }

    private static boolean isIssuedAtValid(JWTClaimsSet claims) {
        Date iat = claims.getIssueTime();
        return iat != null && !iat.after(new Date(new Date().getTime() + IAT_LEEWAY)) ;
    }

}
