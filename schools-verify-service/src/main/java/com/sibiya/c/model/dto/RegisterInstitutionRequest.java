package com.sibiya.c.model.dto;

import javax.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RegisterInstitutionRequest {
  private Long id;
  @NotNull private Long creatorUserID;
  private String officialInstitutionName;
  private String natEmis;
  private String dataYear;
  private String instStatus;
  private String sector;
  private String typeDoE;
  private String phasePED;
  private String specialisation;
  private String registrationDate;
  private String paypointNo;
  private String componentNo;
  private String examNo;
  private String ownerLand;
  private String ownerBuilding;
  private String exDept;
  private String examCentre;
  private String province;
  private String deptMunName;
  private String localMunName;
  private String ward;
  private String subPlace;
  private String region;
  private String district;
  private String circuit;
  private String addressLine1;
  private String addressLine2;
  private String addressLine3;
  private String postCode;
  private String addressLine4;
  private String addrInit;
  private String addressee;
  private String townshipVillage;
  private String townCity;
  private String postAddress;
  private String section;
  private String noFeeSchool;
  private String sectionFunction;
  private String quantile;
  private String nodalArea;
  private String allocation;
  private String telNum;
  private int learners;
  private int educators;
  private String demarcationFrom;
  private String demarcationTo;
  private String oldNatEmis;
  private String newNatEmis;
  private String urbanRuralEnum;
}
