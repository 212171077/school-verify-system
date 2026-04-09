package com.sibiya.c.model.dto;

import com.sibiya.c.model.common.IDataEntity;
import java.util.Date;
import java.util.List;
import lombok.*;

@Setter
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserDetailsResponse implements IDataEntity {
  private static final long serialVersionUID = 1L;

  private Long id;
  private Date createDate;
  private String rsaId;
  private Date dob;
  private String title;
  private String gender;
  private String name;
  private String surname;
  private String cellNumber;
  private String email;
  private String username;
  private Boolean enabled;
  private String status;
  private AddressResponse residentialAddress;
  private AddressResponse postalAddress;
  private Long creatorUserId;
  private Boolean changePassword;
  private Date lastLoginDate;
  private List<RoleResponse> roles;
  private String image;
  private String mainRole;
}
