package com.sibiya.c.model.dto;

import java.util.Date;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class LookupDataResponse {
  private Long id;
  private String description;
  private String code;
  private Date createDate;
  private Date lastUpdateDate;
}
