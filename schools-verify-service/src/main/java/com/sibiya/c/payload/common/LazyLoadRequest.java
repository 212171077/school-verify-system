package com.sibiya.c.payload.common;

import java.util.Map;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class LazyLoadRequest {

  private int first;
  private int pageSize;
  private String sortField;
  private String sortOrder;
  private Map<String, Object> filters;
}
