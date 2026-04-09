package com.sibiya.c.payload.entities;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.io.Serializable;
import java.util.Date;
import java.util.Set;
import javax.validation.constraints.Email;
import javax.validation.constraints.NotBlank;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserDetails implements Serializable {

  @NotBlank private Long id;
  @NotBlank private String name;
  @NotBlank private String surname;
  @NotBlank @Email private String email;
  private Set<String> roles;
  @NotBlank private String rsaId;

  @JsonProperty("dateOfBirth")
  @NotBlank
  private Date dob;

  @NotBlank private String cellNumber;
}
