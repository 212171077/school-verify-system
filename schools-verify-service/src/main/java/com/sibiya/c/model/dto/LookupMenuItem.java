package com.sibiya.c.model.dto;

import java.util.List;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
public class LookupMenuItem {
  private String label;
  private String icon;
  private List<String> routerLink;

  public LookupMenuItem(String label, String icon, List<String> routerLink) {
    this.label = label;
    this.icon = icon;
    this.routerLink = routerLink;
  }

  // getters and setters
}
