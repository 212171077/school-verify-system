package com.sibiya.c.model.dto;

import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
public class TieredSubItem {
  private String label;
  private String icon;
  private List<String> routerLink;

  public TieredSubItem(String label, String icon, List<String> routerLink) {
    this.label = label;
    this.icon = icon;
    this.routerLink = routerLink;
  }
}
