package com.sibiya.c.payload.entities;

import java.util.List;

import com.sibiya.c.model.dto.MenuOptions;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class LoginResponse {
  private String token;
  private String type = "Bearer";
  private Long id;
  private String username;
  private String email;
  private List<String> roles;
  private boolean changePassword;
  private MenuOptions menuOptions;

  public LoginResponse(
      String accessToken,
      Long id,
      String username,
      String email,
      List<String> roles,
      boolean changePassword,
      MenuOptions menuOptions) {
    this.token = accessToken;
    this.id = id;
    this.username = username;
    this.email = email;
    this.roles = roles;
    this.changePassword = changePassword;
    this.menuOptions = menuOptions;
  }
}
