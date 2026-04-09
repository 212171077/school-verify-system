package com.sibiya.c.model.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReportedInstitution {

  @JsonInclude(JsonInclude.Include.NON_NULL)
  private Long id;

  @JsonInclude(JsonInclude.Include.NON_NULL)
  private String createDate;

  @JsonInclude(JsonInclude.Include.NON_NULL)
  private String lastUpdateDate;

  @JsonInclude(JsonInclude.Include.NON_NULL)
  private String institutionName;

  @JsonInclude(JsonInclude.Include.NON_NULL)
  private String knownAs;

  @JsonInclude(JsonInclude.Include.NON_NULL)
  private String refNumber;

  @JsonInclude(JsonInclude.Include.NON_NULL)
  private String investigatorFeedback;

  @JsonInclude(JsonInclude.Include.NON_NULL)
  private String status;

  @JsonInclude(JsonInclude.Include.NON_NULL)
  private String additionalInfo;

  @JsonInclude(JsonInclude.Include.NON_NULL)
  private boolean success;

  @JsonInclude(JsonInclude.Include.NON_NULL)
  private String errorMessage;
}
