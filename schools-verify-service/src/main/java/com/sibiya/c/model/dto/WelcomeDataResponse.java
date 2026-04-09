package com.sibiya.c.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class WelcomeDataResponse {
  private boolean success;
  private String dataPrivacyUrl;
  private String errorMessage;
}
