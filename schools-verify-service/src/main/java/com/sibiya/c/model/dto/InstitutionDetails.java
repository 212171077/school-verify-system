package com.sibiya.c.model.dto;

import java.util.Date;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class InstitutionDetails {

  private Long id;
  private String approvalStatus;
  private Long reviewVersion;
  private String name;
  private String dataYear;
  private String natEmis;
  private String instStatus;
  private String province;
  private String sector;
  private String typeDoE;
  private String phasePED;
  private String specialisation;
  private String ownerLand;
  private String ownerBuilding;
  private String exDept;
  private String paypointNo;
  private String componentNo;
  private String examNo;
  private String examCentre;
  private String address;
  private String gisLongitude;
  private String gisLatitude;
  private String postAddress;
  private String deptMunName;
  private String localMunName;
  private String ward;
  private String subPlace;
  private String region;
  private String district;
  private String circuit;
  private String addrInit;
  private String addreessee;
  private String townshipVillage;
  private String townCity;
  private String telNum;
  private String section;
  private String sectionFunction;
  private String quantile;
  private String nodalArea;
  private String registrationDate;
  private String noFeeSchool;
  private String allocation;
  private String demorcationFrom;
  private String demorcationTo;
  private String oldNatEmis;
  private String newNatEmis;
  private String urbanRural;
  private String learnersAndEducators;
  private String learners;
  private String educators;
  private String statusDescription;
  private String image;
  private String addressLine1;
  private String addressLine2;
  private String addressLine3;
  private String postCode;
  private String addressLine4;
  private Date createDate;
}
