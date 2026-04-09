package com.sibiya.c.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class SaveLookupDataRequest {
  private String entityName;
  private LookupDataRequest data;
}
