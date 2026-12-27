package com.sibiya.c.service;

import com.sibiya.c.exeption.UserNotException;
import com.sibiya.c.model.dto.MessageResponse;
import com.sibiya.c.payload.entities.ForgotPasswordRequest;
import com.sibiya.c.payload.entities.LoginRequest;
import com.sibiya.c.payload.entities.LoginResponse;
import com.sibiya.c.security.jwt.JwtUtils;
import com.sibiya.c.security.AccountAccess;
import com.sibiya.c.security.services.impl.UserDetailsImpl;
import com.sibiya.c.utils.ConstantUtil;
import java.util.List;
import java.util.stream.Collectors;
import lombok.AllArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@AllArgsConstructor
public class AuthService {

  private static final Logger LOGGER = LoggerFactory.getLogger(AuthService.class);
  private AuthenticationManager authenticationManager;
  private AccountAccess accountAccess;
  private JwtUtils jwtUtils;
  private UserControllerService userControllerService;
  private MenuService menuService;

  public ResponseEntity<LoginResponse> authenticateUser(LoginRequest loginRequest) {
    try {
      Authentication authentication =
          authenticationManager.authenticate(
              new UsernamePasswordAuthenticationToken(
                  loginRequest.getUsername(), loginRequest.getPassword()));

      SecurityContextHolder.getContext().setAuthentication(authentication);
      String jwt = jwtUtils.generateJwtToken(authentication);

      UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
      List<String> roles =
          userDetails.getAuthorities().stream()
              .map(GrantedAuthority::getAuthority)
              .collect(Collectors.toList());

      return ResponseEntity.ok(
          new LoginResponse(
              jwt,
              userDetails.getId(),
              userDetails.getUsername(),
              userDetails.getEmail(),
              roles,
              userDetails.isChangePassword(),
              menuService.getMenuOptions(roles)));
    } catch (Exception e) {
      LOGGER.debug("Authentication rejected: {}", e.getClass().getSimpleName());
      throw e;
    }
  }

  public ResponseEntity<?> forgotPassword(ForgotPasswordRequest request) {
    try {
      String mssg =
          "Your password has been successfully reset. "
              + "An email has been sent to the registered email address "
              + "associated with your account containing the new login details. "
              + "Please check your email inbox.";
      userControllerService.notifyUserNewPasswordEmail(request.getEmail(), request.getIdNumber());
      return ResponseEntity.ok(ResponseEntity.ok(new MessageResponse(false, mssg, null)));
    } catch (UserNotException e) {
      LOGGER.error("Error: ", e);
      return ResponseEntity.badRequest().body(new MessageResponse(false, e.getMessage(), null));
    } catch (Exception e) {
      LOGGER.error("Error: ", e);
      return ResponseEntity.ok(
          new MessageResponse(false, ConstantUtil.SERVICE_UNAVAILABLE_MSSG, null));
    }
  }

  // Refresh only an existing authenticated session; do not mint tokens for a supplied account.
  public ResponseEntity<?> refreshExpiredToken(String email) {
    if (!accountAccess.isOwnEmail(email)) {
      return ResponseEntity.status(403)
          .body(new MessageResponse(false, "Account access denied", null));
    }
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    UserDetailsImpl user = (UserDetailsImpl) authentication.getPrincipal();
    List<String> roles = user.getAuthorities().stream()
        .map(GrantedAuthority::getAuthority)
        .collect(Collectors.toList());
    return ResponseEntity.ok(new LoginResponse(
        jwtUtils.generateJwtToken(authentication),
        user.getId(),
        user.getUsername(),
        user.getEmail(),
        roles,
        user.isChangePassword(),
        menuService.getMenuOptions(roles)));
  }
}
