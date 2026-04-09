package com.sibiya.c.model.dto;

import com.sibiya.c.model.common.IDataEntity;
import java.util.Date;
import lombok.*;

@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AddressResponse implements IDataEntity {

  private Long id;
  private String addressLine1;
  private String addressLine2;
  private String addressLine3;
  private String addressLine4;
  private String postCode;
  private Date createDate;
  private Date lastUpdateDate;
  private String gisLongitude;
  private String gisLatitude;
  private String gisSource;
  private String postAddress;
}
