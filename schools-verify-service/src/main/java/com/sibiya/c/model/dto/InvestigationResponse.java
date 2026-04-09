package com.sibiya.c.model.dto;

import java.io.Serializable;
import lombok.*;

@Data
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class InvestigationResponse implements Serializable {

  private String feedbackDetails;
  private String createDate;
}
