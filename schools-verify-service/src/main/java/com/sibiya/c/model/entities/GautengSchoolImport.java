package com.sibiya.c.model.entities;

import static javax.persistence.GenerationType.IDENTITY;

import com.sibiya.c.model.common.IDataEntity;
import java.util.Date;
import javax.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.Fetch;
import org.hibernate.annotations.FetchMode;

@Setter
@Getter
@Entity
@Table(name = "gauteng_school_import")
public class GautengSchoolImport implements IDataEntity {

  @Getter private static final long serialVersionUID = 1L;

  @Id
  @GeneratedValue(strategy = IDENTITY)
  @Column(name = "id", unique = true, nullable = false)
  private Long id;

  @Temporal(TemporalType.TIMESTAMP)
  @Column(name = "create_date", length = 19)
  private Date createDate;

  @Column(name = "last_update_date", length = 19)
  private Date lastUpdateDate;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "last_update_user", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
  private User lastUpdateUser;

  @Column(name = "nat_emis")
  private String natEmis;

  @Column(name = "data_year")
  private String dataYear;

  @Column(name = "province_cd")
  private String provinceCD;

  @Column(name = "province")
  private String province;

  @Column(name = "official_institution_name")
  private String officialInstitutionName;

  @Column(name = "status")
  private String status;

  @Column(name = "sector")
  private String sector;

  @Column(name = "type_doe")
  private String typeDoE;

  @Column(name = "phase_ped")
  private String phasePED;

  @Column(name = "specialization")
  private String specialization;

  @Column(name = "owner_land")
  private String ownerLand;

  @Column(name = "owner_buildings")
  private String ownerBuildings;

  @Column(name = "ex_dept")
  private String exDept;

  @Column(name = "pay_point_no")
  private String payPointNo;

  @Column(name = "component_no")
  private String componentNo;

  @Column(name = "exam_no")
  private String examNo;

  @Column(name = "exam_centre")
  private String examCentre;

  @Column(name = "gis_longitude")
  private String gisLongitude;

  @Column(name = "gis_latitude")
  private String gisLatitude;

  @Column(name = "gis_source")
  private String gisSource;

  @Column(name = "d_mun_name")
  private String dMunName;

  @Column(name = "l_mun_name")
  private String lMunName;

  @Column(name = "ward_id")
  private String wardId;

  @Column(name = "sp_code")
  private String spCode;

  @Column(name = "sp_name")
  private String spName;

  @Column(name = "ei_region")
  private String eiRegion;

  @Column(name = "ei_district")
  private String eiDistrict;

  @Column(name = "ei_circuit")
  private String eiCircuit;

  @Column(name = "addr_init")
  private String addrInit;

  @Column(name = "addressee")
  private String addressee;

  @Column(name = "township_village")
  private String townshipVillage;

  @Column(name = "suburb")
  private String suburb;

  @Column(name = "town_city")
  private String townCity;

  @Column(name = "street_address")
  private String streetAddress;

  @Column(name = "postal_address")
  private String postalAddress;

  @Column(name = "telephone")
  private String telephone;

  @Column(name = "section21")
  private String section21;

  @Column(name = "section21_funct")
  private String section21Funct;

  @Column(name = "quintile")
  private String quintile;

  @Column(name = "nas")
  private String nas;

  @Column(name = "nodal_area")
  private String nodalArea;

  @Column(name = "registration_date")
  private String registrationDate;

  @Column(name = "no_fee_school")
  private String noFeeSchool;

  @Column(name = "allocation")
  private String allocation;

  @Column(name = "demarcation_from")
  private String demarcationFrom;

  @Column(name = "demarcation_to")
  private String demarcationTo;

  @Column(name = "old_natemis")
  private String oldNATEMIS;

  @Column(name = "new_natemis")
  private String newNATEMIS;

  @Column(name = "urban_rural")
  private String urbanRural;

  @Column(name = "learners_2018")
  private String learners2018;

  @Column(name = "educator_2018")
  private String educator2018;
}
