package com.sibiya.c.model.dto;

import java.io.Serializable;
import javax.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class IncidentInvestigationRequest implements Serializable {
  @NotNull private String feedbackDetails;
  @NotNull private Long incidentId;
  @NotNull private String status;
}
