package com.sibiya.c.model.entities;

import com.sibiya.c.model.common.IDataEntity;
import com.sibiya.c.model.enums.UsersStatusEnum;
import com.sibiya.c.model.lookups.Gender;
import com.sibiya.c.model.lookups.Title;
import java.util.Date;
import java.util.HashSet;
import java.util.Set;
import javax.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.Fetch;
import org.hibernate.annotations.FetchMode;

@Setter
@Getter
@Entity
@Table(name = "users")
public class User implements IDataEntity {
  private static final long serialVersionUID = 1L;

  @Id
  @Column(name = "ID")
  @GeneratedValue(strategy = GenerationType.AUTO)
  private Long id;

  @Temporal(TemporalType.TIMESTAMP)
  @Column(name = "create_date", length = 19)
  private Date createDate;

  @Column(name = "rsa_id", length = 20)
  private String rsaId;

  @Column(name = "date_of_birth")
  private Date dob;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.EAGER)
  @JoinColumn(name = "title_id")
  private Title title;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.EAGER)
  @JoinColumn(name = "gender_id")
  private Gender gender;

  @Column(name = "name", nullable = false)
  private String name;

  @Column(name = "surname", nullable = false)
  private String surname;

  @Column(name = "cell_number", nullable = false)
  private String cellNumber;

  @Column(name = "email")
  private String email;

  @Column(name = "username", length = 250)
  private String username;

  @Column(name = "password", length = 250)
  private String password;

  @Column(name = "enabled")
  private Boolean enabled;

  @Enumerated
  @Column(name = "status")
  private UsersStatusEnum status;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.EAGER)
  @JoinColumn(name = "residential_address")
  private Address residentialAddress;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.EAGER)
  @JoinColumn(name = "postal_address")
  private Address postalAddress;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "creator_user_id")
  private User creatorUser;

  @Column(name = "deleted", columnDefinition = "BIT default false")
  private Boolean deleted;

  @Column(name = "last_update_date", length = 19)
  private Date lastUpdateDate;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "last_update_user")
  private User lastUpdateUser;

  @Column(name = "change_password")
  private Boolean changePassword;

  @Column(name = "last_login_date", length = 19)
  private Date lastLoginDate;

  @Lob
  @Column(name = "image", columnDefinition = "TEXT")
  private String image;

  @ManyToMany(fetch = FetchType.LAZY)
  @JoinTable(
      name = "user_roles",
      joinColumns = @JoinColumn(name = "user_id"),
      inverseJoinColumns = @JoinColumn(name = "role_id"))
  private Set<Role> roles = new HashSet<>();
}
