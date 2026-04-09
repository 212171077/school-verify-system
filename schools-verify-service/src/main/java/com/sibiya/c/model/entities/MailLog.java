package com.sibiya.c.model.entities;

import static javax.persistence.GenerationType.IDENTITY;

import java.io.Serializable;
import java.util.Date;
import javax.persistence.Column;
import javax.persistence.Entity;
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
@Table(name = "mail_log")
public class MailLog implements Serializable {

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

  @Column(name = "from_email")
  private String fromEmail;

  @Column(name = "to_email")
  private String toEmail;

  @Column(name = "cc_email")
  private String ccEmails;

  @Column(name = "subject")
  private String subject;

  @Column(name = "content_mssg", length = 5000)
  private String contentMssg;

  @Column(name = "error")
  private Boolean error;

  @Column(name = "error_message", length = 5000)
  private String errorMessage;

  @Fetch(FetchMode.JOIN)
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "last_update_user")
  private User lastUpdateUser;

  public MailLog(
      String fromEmail,
      String toEmail,
      String ccEmails,
      String subject,
      String contentMssg,
      Boolean error,
      String errorMessage) {
    super();
    this.fromEmail = fromEmail;
    this.toEmail = toEmail;
    this.ccEmails = ccEmails;
    this.subject = subject;
    this.contentMssg = contentMssg;
    this.error = error;
    this.errorMessage = errorMessage;
  }
}
