package com.sibiya.c.model.entities;

import static javax.persistence.GenerationType.IDENTITY;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.sibiya.c.model.common.IDataEntity;
import com.sibiya.c.model.enums.*;
import com.sibiya.c.model.lookups.*;
import java.util.Date;
import java.util.UUID;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.Enumerated;
import javax.persistence.FetchType;
import javax.persistence.GeneratedValue;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.Table;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.Fetch;
import org.hibernate.annotations.FetchMode;

@Setter
@Getter
@Entity
@Table(name = "institution")
public class Institution implements IDataEntity {

  private static final long serialVersionUID = 1L;

  @Id
  @GeneratedValue(strategy = IDENTITY)
  @Column(name = "id", unique = true, nullable = false)
  private Long id;

  @Column(name = "uuid", length = 50)
  private String uuid = UUID.randomUUID().toString();

  @Temporal(TemporalType.TIMESTAMP)
  @Column(name = "create_date", length = 19)
  private Date createDate;

  @Column(name = "last_update_date", length = 19)
  private Date lastUpdateDate;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "last_update_user")
  private User lastUpdateUser;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "creator_user")
  private User creatorUser;

  @Column(name = "official_institution_name", length = 250)
  private String officialInstitutionName;

  @Column(name = "data_year", length = 250)
  private String dataYear;

  @Column(name = "nat_emis", length = 250)
  private String natEmis;

  @Enumerated
  @Column(name = "inst_status_enum")
  private InstStatusEnum instStatusEnum;

  @Enumerated
  @Column(name = "approval_status")
  private ApprovalStatusEnum approvalStatus;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "province_id")
  private Province provinceLookup;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "sector_id")
  private Sector sectorLookup;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "type_doe_id")
  private TypeDoE typeDoELookup;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "phase_ped_id")
  private PhasePED phasePEDLookup;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "specialisation_id")
  private Specialisation specialisationLookup;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "owner_land_id")
  private OwnerLand ownerLandLookup;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "owner_building_id")
  private OwnerBuilding ownerBuildingLookup;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "ex_dept_id")
  private ExDept exDeptLookup;

  @Column(name = "paypoint_no", length = 250)
  private String paypointNo;

  @Column(name = "componet_no", length = 250)
  private String componetNo;

  @Column(name = "exam_no", length = 250)
  private String examNo;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "exam_centre_id")
  private ExamCentre examCentreLookup;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "address_id")
  private Address address;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "dept_mun_name_id")
  private DeptMunName deptMunNameLookup;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "local_mun_name_id")
  private LocalMunName localMunNameLookup;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "ward_id")
  private Ward wardLookup;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "sub_place_id")
  private SubPlace subPlaceLookup;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "region_id")
  private Region regionLookup;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "district_id")
  private District districtLookup;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "circuit_id")
  private Circuit circuitLookup;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "addr_init_id")
  private AddrInit addrInitLookup;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "addreessee_id")
  private Addreessee addreesseeLookup;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "township_village_id")
  private TownshipVillage townshipVillageLookup;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "town_city_id")
  private TownCity townCityLookup;

  @Column(name = "tel_num", length = 15)
  private String telNum;

  @Enumerated
  @Column(name = "section")
  private SectionEnum section;

  @Column(name = "fection_21_funct", length = 250)
  private String section21Funct;

  @Column(name = "Quantile", length = 250)
  private String quantile;

  @Column(name = "nodal_area", length = 250)
  private String nodalArea;

  @Temporal(TemporalType.TIMESTAMP)
  @Column(name = "registration_date", length = 19)
  private Date registrationDate;

  @Enumerated
  @Column(name = "no_fee_school")
  private NoFeeSchoolEnum noFeeSchoolEnum;

  @Column(name = "allocation")
  private String allocation;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "demorcation_from_id")
  private Province femorcationFrom;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "demorcation_to_id")
  private Province femorcationTo;

  @Column(name = "old_natemis")
  private String oldNATEMIS;

  @Column(name = "new_natemis")
  private String newNATEMIS;

  @Enumerated
  @Column(name = "urban_rural")
  private UrbanRuralEnum urbanRuralEnum;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "learners_and_educators_id")
  private LearnersAndEducators learnersAndEducators;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "gauteng_school_import_id")
  private GautengSchoolImport gautengSchoolImport;

  @Column(name = "image")
  private String image;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "supervisor_user_id", referencedColumnName = "id")
  private User supervisor;

  @JsonIgnore
  @Column(name = "deleted", nullable = false, columnDefinition = ("boolean default false"))
  private Boolean deleted;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "approved_by_user_id", referencedColumnName = "id")
  private User approvedBy;
}
