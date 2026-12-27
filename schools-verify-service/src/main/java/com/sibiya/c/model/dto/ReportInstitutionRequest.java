package com.sibiya.c.model.dto;

import javax.validation.constraints.Email;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ReportInstitutionRequest {

  @NotBlank @Size(max = 255)
  private String instName;
  @NotBlank @Size(max = 255)
  private String instKnownAs;
  @NotBlank @Size(max = 5000)
  private String additionalInfo;
  @NotBlank @Size(max = 255)
  private String userName;
  @NotBlank @Size(max = 255)
  private String userSurname;
  @NotBlank @Email @Size(max = 255)
  private String userEmail;
  @NotBlank @Size(max = 255)
  private String userCellNumber;
  @NotBlank @Size(max = 255)
  private String instAddressLine1;
  @Size(max = 255)
  private String instAddressLine2;
  @Size(max = 255)
  private String instAddressLine3;
  @NotBlank @Size(max = 255)
  private String instSuburb;
  @NotBlank @Size(max = 255)
  private String instPostalCode;
  @NotBlank @Size(max = 255)
  private String cityName;
}
