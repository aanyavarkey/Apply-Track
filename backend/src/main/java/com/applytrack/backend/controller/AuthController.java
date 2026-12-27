
package com.applytrack.backend.controller;

import com.applytrack.backend.entity.User;
import com.applytrack.backend.security.JwtService;
import com.applytrack.backend.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;

    public AuthController(AuthService authService, JwtService jwtService) {
        this.authService = authService;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        try {
            User savedUser = authService.register(user);

            return ResponseEntity.ok(Map.of(
                    "message", "Registration successful!",
                    "name", savedUser.getName(),
                    "email", savedUser.getEmail()
            ));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", e.getMessage())
            );
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {

        String email = request.get("email");
        String password = request.get("password");

        if (!authService.login(email, password)) {
            return ResponseEntity.status(401).body(
                    Map.of("error", "Invalid email or password")
            );
        }

        String token = jwtService.generateToken(email);

        return ResponseEntity.ok(Map.of(
                "token", token,
                "message", "Login successful!"
        ));
    }
}
