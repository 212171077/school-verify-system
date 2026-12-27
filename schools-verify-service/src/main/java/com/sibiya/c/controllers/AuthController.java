package com.sibiya.c.controllers;

import com.sibiya.c.payload.entities.ForgotPasswordRequest;
import com.sibiya.c.payload.entities.LoginRequest;
import com.sibiya.c.service.AuthService;
import javax.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.access.method.P;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth")
@AllArgsConstructor
public class AuthController {

  private AuthService authService;

  @PostMapping("/login")
  public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
    return authService.authenticateUser(loginRequest);
  }

  @PostMapping("/forgot_password")
  public ResponseEntity<?> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
    return authService.forgotPassword(request);
  }

  @GetMapping("/refresh_token_expiry_time/{email}")
  @PreAuthorize("hasRole('USER') and @accountAccess.isOwnEmail(#email)")
  public ResponseEntity<?> refreshTokenExpiryTime(@P("email") @PathVariable("email") String email) {
    return authService.refreshExpiredToken(email);
  }
}
