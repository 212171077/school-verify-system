package com.sibiya.c.model.entities;

import static javax.persistence.GenerationType.IDENTITY;

import com.sibiya.c.model.enums.ReportedInstitutionsStatus;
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
@Table(name = "reported_incidents")
public class ReportedIncidents implements Serializable {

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

  @Column(name = "reporter_name")
  private String reporterName;

  @Column(name = "reporter_surname")
  private String reporterSurname;

  @Column(name = "reporter_email")
  private String reporterEmail;

  @Column(name = "reporter_cell_number")
  private String reporterCellNumber;

  @Column(name = "type")
  private String type;

  @Column(name = "date")
  private String date;

  @Column(name = "time")
  private String time;

  @Column(name = "location")
  private String location;

  @Column(name = "description")
  private String description;

  @Lob
  @Column(name = "image", columnDefinition = "TEXT")
  private String image;

  @Column(name = "ref_number")
  private String refNumber;

  @Column(name = "investigator_feedback", length = 5000)
  private String investigatorFeedback;

  @Enumerated
  @Column(name = "status")
  private ReportedInstitutionsStatus status;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "investigator_id")
  private User investigator;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "last_update_user", foreignKey = @ForeignKey(ConstraintMode.NO_CONSTRAINT))
  private User lastUpdateUser;

  @Column(name = "is_anonymous")
  private boolean isAnonymous;

  @OneToMany(mappedBy = "reportedIncident", cascade = CascadeType.REMOVE, fetch = FetchType.EAGER)
  private List<Investigation> investigationList;
}
