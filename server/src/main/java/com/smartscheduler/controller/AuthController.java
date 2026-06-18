package com.smartscheduler.controller;

import com.smartscheduler.dto.SigninRequest;
import com.smartscheduler.dto.SignupRequest;
import com.smartscheduler.model.User;
import com.smartscheduler.repository.UserRepository;
import com.smartscheduler.security.CookieUtil;
import com.smartscheduler.security.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtUtil jwtUtil;
    @Autowired private CookieUtil cookieUtil;

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody SignupRequest body, HttpServletResponse response) {
        String email = body.getEmail();
        String password = body.getPassword();

        if (email == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email and password required"));
        }

        if (userRepository.findByEmail(email.toLowerCase()) != null) {
            return ResponseEntity.status(409).body(Map.of("message", "Email already registered"));
        }

        String did = cookieUtil.setDeviceCookie(response);

        User user = new User();
        user.setEmail(email.toLowerCase());
        user.setPassword(passwordEncoder.encode(password));
        user.setDeviceId(did);
        user.setCreated(System.currentTimeMillis());
        user.setModified(System.currentTimeMillis());
        userRepository.save(user);

        return ResponseEntity.status(201).body(Map.of("message", "Account created"));
    }

    @PostMapping("/signin")
    public ResponseEntity<?> signin(@RequestBody SigninRequest body,
                                    HttpServletRequest request,
                                    HttpServletResponse response) {
        String email = body.getEmail();
        String password = body.getPassword();

        if (email == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email and password required"));
        }

        String did = cookieUtil.getDeviceId(request);

        User user = userRepository.findByEmail(email.toLowerCase());
        if (user == null) {
            return ResponseEntity.status(404).body(Map.of("message", "User not found"));
        }

        if (!passwordEncoder.matches(password, user.getPassword())) {
            return ResponseEntity.status(401).body(Map.of("message", "Invalid credentials"));
        }

        // Mirrors original: set new DID cookie if device is unknown, but JWT uses stored deviceId
        if (user.getDeviceId() == null || !user.getDeviceId().equals(did)) {
            cookieUtil.setDeviceCookie(response);
        }

        String deviceIdForToken = user.getDeviceId() != null ? user.getDeviceId() : "";
        String token = jwtUtil.sign(user.getId(), deviceIdForToken);
        cookieUtil.setAuthCookie(response, token);

        return ResponseEntity.ok(Map.of("user", user));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletResponse response) {
        cookieUtil.removeAuthCookie(response);
        return ResponseEntity.ok(Map.of("message", "Logged out"));
    }
}
