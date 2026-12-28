package com.sibiya.c.model.dto;

import javax.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ApproveInstitutionRequest {
  @NotNull private Long userId;
  @NotNull private Long institutionId;
  @NotNull private Long taskId;
  private Long reviewVersion;
}
