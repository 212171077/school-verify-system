package com.sibiya.c.model.dto;

import java.util.List;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
public class TieredItem {
  private String label;
  private String icon;
  private List<TieredSubItem> items;

  public TieredItem(String label, String icon, List<TieredSubItem> items) {
    this.label = label;
    this.icon = icon;
    this.items = items;
  }
}
