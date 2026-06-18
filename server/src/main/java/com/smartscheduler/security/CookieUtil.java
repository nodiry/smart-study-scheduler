package com.smartscheduler.security;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Arrays;
import java.util.UUID;

@Component
public class CookieUtil {

    public void setAuthCookie(HttpServletResponse response, String token) {
        ResponseCookie cookie = ResponseCookie.from("Access", token)
                .httpOnly(true)
                .secure(true)
                .sameSite("None")
                .maxAge(Duration.ofHours(12))
                .path("/")
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    public String setDeviceCookie(HttpServletResponse response) {
        String did = UUID.randomUUID().toString();
        ResponseCookie cookie = ResponseCookie.from("DID", did)
                .httpOnly(false)
                .secure(true)
                .sameSite("None")
                .maxAge(Duration.ofDays(365))
                .path("/")
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
        return did;
    }

    public void removeAuthCookie(HttpServletResponse response) {
        ResponseCookie cookie = ResponseCookie.from("Access", "")
                .httpOnly(true)
                .secure(true)
                .sameSite("None")
                .maxAge(Duration.ZERO)
                .path("/")
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    public String getCookieValue(HttpServletRequest request, String name) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) return null;
        return Arrays.stream(cookies)
                .filter(c -> c.getName().equals(name))
                .map(Cookie::getValue)
                .findFirst()
                .orElse(null);
    }

    public String getDeviceId(HttpServletRequest request) {
        String did = request.getHeader("deviceid");
        if (did == null) did = getCookieValue(request, "DID");
        return did;
    }

    public String getAccessToken(HttpServletRequest request) {
        String token = request.getHeader("Access");
        if (token == null) token = getCookieValue(request, "Access");
        return token;
    }
}
