package com.sibiya.c.model.dto;

import java.util.Date;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MailLogResponse {

  private Date createDate;
  private String fromEmail;
  private String toEmail;
  private String subject;
  private Boolean error;
  private String errorMessage;
  private String status;
}
