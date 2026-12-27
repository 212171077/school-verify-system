package com.sibiya.c.security.services.impl;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.sibiya.c.model.entities.User;
import com.sibiya.c.model.enums.UsersStatusEnum;
import java.util.Collection;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

public class UserDetailsImpl implements UserDetails {
  private static final long serialVersionUID = 1L;

  private final Long id;

  private final String username;

  private final String email;

  @JsonIgnore private final String password;

  private final Collection<? extends GrantedAuthority> authorities;

  @Getter private boolean changePassword;

  private final boolean enabled;

  public UserDetailsImpl(
      Long id,
      String username,
      String email,
      String password,
      Collection<? extends GrantedAuthority> authorities,
      boolean changePassword,
      boolean enabled) {
    this.id = id;
    this.username = username;
    this.email = email;
    this.password = password;
    this.authorities = authorities;
    this.changePassword = changePassword;
    this.enabled = enabled;
  }

  public static UserDetailsImpl build(User user) {
    List<GrantedAuthority> authorities =
        user.getRoles().stream()
            .map(role -> new SimpleGrantedAuthority(role.getCode()))
            .collect(Collectors.toList());
    return new UserDetailsImpl(
        user.getId(),
        user.getEmail(),
        user.getEmail(),
        user.getPassword(),
        authorities,
        (user.getChangePassword() != null && user.getChangePassword()),
        // Legacy accounts predate the enabled field; explicit disable/inactive always wins.
        !Boolean.FALSE.equals(user.getEnabled()) && user.getStatus() != UsersStatusEnum.IN_ACTIVE);
  }

  @Override
  public Collection<? extends GrantedAuthority> getAuthorities() {
    return authorities;
  }

  public Long getId() {
    return id;
  }

  public String getEmail() {
    return email;
  }

  @Override
  public String getPassword() {
    return password;
  }

  @Override
  public String getUsername() {
    return username;
  }

  @Override
  public boolean isAccountNonExpired() {
    return true;
  }

  @Override
  public boolean isAccountNonLocked() {
    return true;
  }

  @Override
  public boolean isCredentialsNonExpired() {
    return true;
  }

  @Override
  public boolean isEnabled() {
    return enabled;
  }

  @Override
  public boolean equals(Object o) {
    if (this == o) return true;
    if (o == null || getClass() != o.getClass()) return false;
    UserDetailsImpl user = (UserDetailsImpl) o;
    return Objects.equals(id, user.id);
  }

  public void setChangePassword(boolean changePassword) {
    this.changePassword = changePassword;
  }
}
