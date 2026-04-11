package com.sibiya.c.model.dto;

import java.util.Date;
import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class ReportedIncidentsResponse {

  private Long id;
  private Date createDate;
  private Date lastUpdateDate;
  private String reporterName;
  private String reporterSurname;
  private String reporterEmail;
  private String reporterCellNumber;
  private String type;
  private String date;
  private String time;
  private String location;
  private String description;
  private String image;
  private String refNumber;
  private List<InvestigationResponse> investigationList;
  private String status;
  private String investigatorName;
  private String investigatorSurname;
  private String investigatorEmail;
  private String investigatorCell;
  private String investigatorFeedback;
  private boolean isAnonymous;
}
