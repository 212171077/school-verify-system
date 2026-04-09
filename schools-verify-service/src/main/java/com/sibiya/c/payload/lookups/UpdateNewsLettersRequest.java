package com.sibiya.c.payload.lookups;

import javax.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateNewsLettersRequest extends LookupRequest {

  @NotNull private Long id;
}
