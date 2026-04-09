package com.sibiya.c.payload.lookups;

import javax.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class UpdateSecurityQuestionRequest extends LookupRequest {

  @NotNull private Long id;
}
