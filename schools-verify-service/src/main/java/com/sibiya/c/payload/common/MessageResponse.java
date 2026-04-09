package com.sibiya.c.payload.common;

import java.io.Serializable;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class MessageResponse implements Serializable {
  private boolean success;
  private String message;
}
