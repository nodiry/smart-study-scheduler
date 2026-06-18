package com.smartscheduler.controller;

import com.smartscheduler.dto.UpdateUserRequest;
import com.smartscheduler.model.User;
import com.smartscheduler.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/user")
public class UserController {

    @Autowired private UserRepository userRepository;

    @GetMapping("/me")
    public ResponseEntity<?> getMe(HttpServletRequest request) {
        String userId = (String) request.getAttribute("userId");
        return userRepository.findById(userId)
                .<ResponseEntity<?>>map(u -> ResponseEntity.ok(Map.of("user", u)))
                .orElse(ResponseEntity.status(404).body(Map.of("message", "Not found")));
    }

    @PutMapping("/me")
    public ResponseEntity<?> updateMe(@RequestBody UpdateUserRequest body, HttpServletRequest request) {
        String userId = (String) request.getAttribute("userId");

        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body(Map.of("message", "Not found"));
        }

        user.setModified(System.currentTimeMillis());
        if (body.getUsername() != null) user.setUsername(body.getUsername());
        if (body.getCamera() != null) user.setCamera(body.getCamera());
        if (body.getSubjects() != null) user.setSubjects(body.getSubjects());

        user = userRepository.save(user);
        return ResponseEntity.ok(Map.of("user", user));
    }

    @DeleteMapping("/me")
    public ResponseEntity<?> deleteMe(HttpServletRequest request) {
        String userId = (String) request.getAttribute("userId");
        userRepository.deleteById(userId);
        return ResponseEntity.ok(Map.of("message", "Account deleted"));
    }
}
