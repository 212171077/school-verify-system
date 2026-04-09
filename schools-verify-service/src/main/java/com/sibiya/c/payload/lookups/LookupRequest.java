package com.sibiya.c.payload.lookups;

import java.io.Serializable;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class LookupRequest implements Serializable {

  @NotNull private Long userId;
  @NotBlank private String description;
}
