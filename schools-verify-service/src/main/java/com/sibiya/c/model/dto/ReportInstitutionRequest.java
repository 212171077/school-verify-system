package com.sibiya.c.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ReportInstitutionRequest {

  private String instName;
  private String instKnownAs;
  private String additionalInfo;
  private String userName;
  private String userSurname;
  private String userEmail;
  private String userCellNumber;
  private String instAddressLine1;
  private String instAddressLine2;
  private String instAddressLine3;
  private String instSuburb;
  private String instPostalCode;
  private String cityName;
}
