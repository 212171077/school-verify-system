package com.sibiya.c.model.entities;

import static javax.persistence.GenerationType.IDENTITY;

import com.sibiya.c.model.enums.ReportedInstitutionsStatus;
import com.sibiya.c.model.lookups.TownCity;
import java.io.Serializable;
import java.util.Date;
import java.util.List;
import javax.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.Fetch;
import org.hibernate.annotations.FetchMode;

@Setter
@Getter
@Entity
@Table(name = "reported_institutions")
public class ReportedInstitutions implements Serializable {

  private static final long serialVersionUID = 1L;

  @Id
  @GeneratedValue(strategy = IDENTITY)
  @Column(name = "id", unique = true, nullable = false)
  private Long id;

  @Temporal(TemporalType.TIMESTAMP)
  @Column(name = "create_date", length = 19)
  private Date createDate;

  @Column(name = "last_update_date", length = 19)
  private Date lastUpdateDate;

  @Column(name = "institution_name")
  private String institutionName;

  @Column(name = "known_as")
  private String knownAs;

  @Column(name = "ref_number")
  private String refNumber;

  @Column(name = "investigator_feedback", length = 5000)
  private String investigatorFeedback;

  @Enumerated
  @Column(name = "status")
  private ReportedInstitutionsStatus status;

  @Column(name = "additional_info", length = 5000)
  private String additionalInfo;

  @Column(name = "reporter_name")
  private String reporterName;

  @Column(name = "reporter_surname")
  private String reporterSurname;

  @Column(name = "reporter_email")
  private String reporterEmail;

  @Column(name = "reporter_cell")
  private String reporterCell;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "investigator_id")
  private User investigator;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "last_update_user", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
  private User lastUpdateUser;

  @Column(name = "address_line_1", nullable = false)
  private String addressLine1;

  @Column(name = "address_line_2", nullable = false)
  private String addressLine2;

  @Column(name = "address_line_3")
  private String addressLine3;

  @Column(name = "address_line_4")
  private String addressLine4;

  @Column(name = "post_code")
  private String postCode;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "town_city_id")
  private TownCity townCityLookup;

  @Column(name = "deleted", nullable = false, columnDefinition = ("boolean default false"))
  private Boolean deleted = false;

  @OneToMany(
      mappedBy = "reportedInstitution",
      cascade = CascadeType.REMOVE,
      fetch = FetchType.EAGER)
  private List<Investigation> investigationList;
}
