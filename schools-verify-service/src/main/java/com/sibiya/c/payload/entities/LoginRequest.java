package com.sibiya.c.payload.entities;

import java.io.Serializable;
import javax.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class LoginRequest implements Serializable {
  @NotBlank private String username;

  @NotBlank private String password;
}
