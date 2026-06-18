package com.smartscheduler.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;

@Component
public class AuthFilter extends OncePerRequestFilter {

    @Autowired private JwtUtil jwtUtil;
    @Autowired private CookieUtil cookieUtil;
    @Autowired private ObjectMapper objectMapper;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        String path = request.getRequestURI();

        if (!path.startsWith("/user") && !path.startsWith("/test")) {
            chain.doFilter(request, response);
            return;
        }

        String did = cookieUtil.getDeviceId(request);
        if (did == null) {
            sendError(response, 400, "Qurilma ID yo'q");
            return;
        }

        String token = cookieUtil.getAccessToken(request);
        if (token == null) {
            sendError(response, 401, "Kirish tokeni yo'q");
            return;
        }

        try {
            Claims claims = jwtUtil.verify(token);
            String tokenDid = claims.get("did", String.class);

            if (!did.equals(tokenDid)) {
                sendError(response, 403, "Qurilma mos kelmadi");
                return;
            }

            request.setAttribute("userId", claims.get("id", String.class));
            request.setAttribute("deviceId", tokenDid);
            chain.doFilter(request, response);
        } catch (Exception e) {
            sendError(response, 401, "Invalid token");
        }
    }

    private void sendError(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        objectMapper.writeValue(response.getWriter(), Map.of("message", message));
    }
}
