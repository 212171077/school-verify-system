package com.sibiya.c.model.dto;

import javax.persistence.Column;
import javax.persistence.Lob;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ReportIncidentRequest {
  private String reporterName;
  private String reporterSurname;
  private String reporterEmail;
  private String reporterCellNumber;
  private String type;
  private String date;
  private String time;
  private String location;
  private String description;
  private boolean isAnonymous;

  @Lob
  @Column(columnDefinition = "TEXT")
  private String image;
}
