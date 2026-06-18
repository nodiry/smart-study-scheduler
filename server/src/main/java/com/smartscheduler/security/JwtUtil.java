package com.smartscheduler.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Arrays;
import java.util.Date;

@Component
public class JwtUtil {

    @Value("${jwt.secret:dev-secret-change-in-production}")
    private String secret;

    private SecretKey key() {
        byte[] bytes = secret.getBytes(StandardCharsets.UTF_8);
        // HS256 requires at least 32 bytes
        if (bytes.length < 32) bytes = Arrays.copyOf(bytes, 32);
        return Keys.hmacShaKeyFor(bytes);
    }

    public String sign(String id, String did) {
        return Jwts.builder()
                .claim("id", id)
                .claim("did", did)
                .expiration(Date.from(Instant.now().plusSeconds(43200))) // 12h
                .signWith(key())
                .compact();
    }

    public Claims verify(String token) {
        return Jwts.parser()
                .verifyWith(key())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
