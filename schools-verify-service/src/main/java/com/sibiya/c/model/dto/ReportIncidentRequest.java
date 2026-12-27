package com.sibiya.c.model.dto;

import com.fasterxml.jackson.annotation.JsonIgnore;
import javax.validation.constraints.AssertTrue;
import javax.validation.constraints.Email;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;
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
  @Size(max = 255)
  private String reporterName;
  @Size(max = 255)
  private String reporterSurname;
  @NotBlank @Email @Size(max = 255)
  private String reporterEmail;
  @Size(max = 255)
  private String reporterCellNumber;
  @NotBlank @Size(max = 255)
  private String type;
  @NotBlank @Size(max = 255)
  private String date;
  @NotBlank @Size(max = 255)
  private String time;
  @NotBlank @Size(max = 255)
  private String location;
  @NotBlank @Size(max = 255)
  private String description;
  private boolean isAnonymous;

  @Lob
  @Column(columnDefinition = "TEXT")
  @Size(max = 65535)
  private String image;

  @JsonIgnore
  @AssertTrue(message = "Name, surname and cell number are required for non-anonymous reports")
  public boolean isReporterDetailsValid() {
    return isAnonymous || (notBlank(reporterName) && notBlank(reporterSurname)
        && notBlank(reporterCellNumber));
  }

  private static boolean notBlank(String value) {
    return value != null && !value.trim().isEmpty();
  }
}
