package com.sibiya.c.model.dto;

import java.util.List;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
public class UserMenuItem {
  private String label;
  private String icon;
  private List<String> routerLink;
  private List<UserMenuItem> items;

  public UserMenuItem(
      String label, String icon, List<String> routerLink, List<UserMenuItem> items) {
    this.label = label;
    this.icon = icon;
    this.routerLink = routerLink;
    this.items = items;
  }
}
