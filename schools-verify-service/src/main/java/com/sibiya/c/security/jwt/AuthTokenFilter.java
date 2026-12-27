package com.sibiya.c.security.jwt;

import com.sibiya.c.security.services.impl.UserDetailsServiceImpl;
import com.sibiya.c.security.services.impl.UserDetailsImpl;
import io.jsonwebtoken.Claims;
import java.io.IOException;
import javax.servlet.FilterChain;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

public class AuthTokenFilter extends OncePerRequestFilter {
  private static final Logger LOGGER = LoggerFactory.getLogger(AuthTokenFilter.class);
  @Autowired private JwtUtils jwtUtils;
  @Autowired private UserDetailsServiceImpl userDetailsService;

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
      throws ServletException, IOException {
    String jwt = parseJwt(request);
    if (jwt != null) {
      try {
        Claims claims = jwtUtils.verifiedClaims(jwt);
        UserDetails userDetails = userDetailsService.loadUserByUsername(claims.getSubject());
        // The subject is an editable email. The signed audience binds the token to the immutable user id.
        if (userDetails instanceof UserDetailsImpl && userDetails.isEnabled()
            && userDetails.isAccountNonLocked() && userDetails.isAccountNonExpired()
            && userDetails.isCredentialsNonExpired()
            && ("USER_" + ((UserDetailsImpl) userDetails).getId()).equals(claims.getAudience())
            && permittedWhileChangingPassword((UserDetailsImpl) userDetails, claims, request)) {
          UsernamePasswordAuthenticationToken authentication =
              new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
          authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
          SecurityContextHolder.getContext().setAuthentication(authentication);
        }
      } catch (Exception e) {
        SecurityContextHolder.clearContext();
        // Invalid, expired, revoked or malformed credentials are handled as unauthenticated.
        // Never log a token or the exception's claims.
        LOGGER.debug("JWT authentication rejected: {}", e.getClass().getSimpleName());
      }
    }
    // Let Spring Security determine 401/403 and let public requests continue anonymously.
    // Do not swallow downstream controller or security exceptions.
    filterChain.doFilter(request, response);
  }

  private boolean permittedWhileChangingPassword(UserDetailsImpl user, Claims claims,
      HttpServletRequest request) {
    if (!user.isChangePassword()) {
      return true;
    }
    // Pending first-login or password-reset credentials grant a single capability, not a full
    // authenticated session. A previously issued normal-session token may not use that capability.
    return "POST".equals(request.getMethod())
        && "/api/user/change_password".equals(request.getServletPath())
        && Boolean.TRUE.equals(claims.get("passwordChangeRequired"));
  }

  private String parseJwt(HttpServletRequest request) {
    String headerAuth = request.getHeader("Authorization");
    if (StringUtils.hasText(headerAuth) && headerAuth.startsWith("Bearer ")) {
      return headerAuth.substring(7);
    } else return null;
  }
}
