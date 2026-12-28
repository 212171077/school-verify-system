package com.sibiya.c.model.dto;

import java.util.List;
import javax.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RejectInstitutionRequest {
  @NotNull private Long userId;
  @NotNull private Long institutionId;
  @NotNull private Long taskId;
  private Long reviewVersion;
  @NotNull private List<Long> rejectReasonIdList;
}
