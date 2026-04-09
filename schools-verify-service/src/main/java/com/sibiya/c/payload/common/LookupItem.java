package com.sibiya.c.payload.common;

import java.util.Date;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class LookupItem {
  private Long id;
  private String description;
  private Date updatedDate;
  private Date createdDate;
}
