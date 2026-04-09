package com.sibiya.c.model.dto;

import java.util.List;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
public class LookupMenu {
  private String label;
  private String icon;
  private List<LookupMenuItem> items;

  public LookupMenu(String label, String icon, List<LookupMenuItem> items) {
    this.label = label;
    this.icon = icon;
    this.items = items;
  }
}
