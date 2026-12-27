package com.sibiya.c.security;

import com.sibiya.c.security.services.impl.UserDetailsImpl;
import java.util.Objects;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/** Ownership checks use the authenticated database-backed identity, never request-supplied roles. */
@Component
public class AccountAccess {

  private UserDetailsImpl currentUser() {
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    if (authentication == null || !authentication.isAuthenticated()
        || !(authentication.getPrincipal() instanceof UserDetailsImpl)) {
      return null;
    }
    return (UserDetailsImpl) authentication.getPrincipal();
  }

  public boolean isSelf(Long id) {
    UserDetailsImpl user = currentUser();
    return user != null && id != null && Objects.equals(user.getId(), id);
  }

  public boolean isOwnEmail(String email) {
    UserDetailsImpl user = currentUser();
    return user != null && email != null && email.equalsIgnoreCase(user.getEmail());
  }

  public boolean isAdmin() {
    UserDetailsImpl user = currentUser();
    return user != null && user.getAuthorities().stream()
        .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
  }

  public boolean isSelfOrAdmin(Long id) {
    return id != null && (isSelf(id) || isAdmin());
  }
}
