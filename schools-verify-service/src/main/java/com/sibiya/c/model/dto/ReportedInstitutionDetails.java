package com.sibiya.c.model.dto;

import java.util.Date;
import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class ReportedInstitutionDetails {
  private Long id;
  private Date createDate;
  private Date lastUpdateDate;
  private String institutionName;
  private String knownAs;
  private String refNumber;
  private List<InvestigationResponse> investigationList;
  private String status;
  private String additionalInfo;
  private String reporterName;
  private String reporterSurname;
  private String reporterEmail;
  private String reporterCell;
  private String investigatorName;
  private String investigatorSurname;
  private String investigatorEmail;
  private String investigatorCell;
  private String addressLine1;
  private String addressLine2;
  private String addressLine3;
  private String addressLine4;
  private String postCode;
  private String townCity;
}
