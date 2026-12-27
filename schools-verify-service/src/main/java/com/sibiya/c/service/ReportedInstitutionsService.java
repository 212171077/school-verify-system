package com.sibiya.c.service;

import com.sibiya.c.mail.MailSender;
import com.sibiya.c.model.dto.Mail;
import com.sibiya.c.model.dto.ReportInstitutionRequest;
import com.sibiya.c.model.entities.ReportedInstitutions;
import com.sibiya.c.model.entities.Role;
import com.sibiya.c.model.entities.User;
import com.sibiya.c.model.entities.UserRole;
import com.sibiya.c.model.enums.ReportedInstitutionsStatus;
import com.sibiya.c.repository.entities.ReportedInstitutionsRepository;
import com.sibiya.c.repository.lookups.TownCityRepository;
import java.util.Date;
import java.util.List;
import java.util.Random;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class ReportedInstitutionsService {
  private static final String BR = "<br/>";
  private final ReportedInstitutionsRepository repository;
  private final MailSender mailSender;
  private final RoleService roleService;
  private final UserRoleService userRoleService;
  private final TownCityRepository townCityRepository;
  Random random = new Random();

  @Autowired
  public ReportedInstitutionsService(
      ReportedInstitutionsRepository repository,
      MailSender mailSender,
      RoleService roleService,
      UserRoleService userRoleService,
      TownCityRepository townCityRepository) {
    this.repository = repository;
    this.mailSender = mailSender;
    this.roleService = roleService;
    this.userRoleService = userRoleService;
    this.townCityRepository = townCityRepository;
  }

  public ReportedInstitutions findById(Long id) {
    return repository.findById(id).orElse(null);
  }

  public ReportedInstitutions findByRefNumber(String refNum) {
    return repository.findByRefNumber(refNum.trim());
  }

  @CacheEvict(value = {"institutionsCache", "reported_institutions"}, allEntries = true)
  public void submitReportedInstitutions(ReportInstitutionRequest request) {
    log.info("Report Institution Request: {}", request);
    ReportedInstitutions reportedInstitutions = new ReportedInstitutions();
    reportedInstitutions.setCreateDate(new Date());
    reportedInstitutions.setInstitutionName(request.getInstName());
    reportedInstitutions.setReporterName(request.getUserName());
    reportedInstitutions.setReporterSurname(request.getUserSurname());
    reportedInstitutions.setReporterEmail(request.getUserEmail());
    reportedInstitutions.setReporterCell(request.getUserCellNumber());
    reportedInstitutions.setKnownAs(request.getInstKnownAs());
    reportedInstitutions.setLastUpdateDate(new Date());
    reportedInstitutions.setAddressLine1(request.getInstAddressLine1());
    reportedInstitutions.setAddressLine2(request.getInstAddressLine2() == null ? "" : request.getInstAddressLine2());
    reportedInstitutions.setAddressLine3(request.getInstAddressLine3());
    reportedInstitutions.setAddressLine4(request.getInstSuburb());
    reportedInstitutions.setPostCode(request.getInstPostalCode());
    reportedInstitutions.setAdditionalInfo(request.getAdditionalInfo());
    reportedInstitutions.setStatus(ReportedInstitutionsStatus.SUBMITTED);
    reportedInstitutions.setInvestigator(getInvestigator());
    reportedInstitutions.setTownCityLookup(
        townCityRepository.findByDescription(request.getCityName()));

    repository.save(reportedInstitutions);
    reportedInstitutions.setRefNumber(getRefNumber() + reportedInstitutions.getId());
    repository.save(reportedInstitutions);
    sendRefeNumberToReport(reportedInstitutions);

    if (reportedInstitutions.getInvestigator() != null) {
      sendEmailNotificationToInvestigator(reportedInstitutions.getInvestigator());
    }
  }

  private String getRefNumber() {
    StringBuilder buffer = new StringBuilder();
    // Generate random alphabetic characters
    for (int i = 0; i < 3; i++) {
      char randomChar = (char) (random.nextInt(26) + 'a');
      buffer.append(randomChar);
    }
    // Append a portion of the current system time
    long currentTime = System.currentTimeMillis();
    buffer.append(currentTime % 100);

    return buffer.toString().toUpperCase();
  }

  @CacheEvict(value = "reported_institutions", allEntries = true)
  public void saveReportedInstitutions(ReportedInstitutions reportedInstitutions) {
    if (reportedInstitutions.getId() == null) {
      reportedInstitutions.setCreateDate(new Date());
    } else {
      reportedInstitutions.setLastUpdateDate(new Date());
    }
    repository.save(reportedInstitutions);
  }

  @Cacheable("reported_institutions")
  public List<ReportedInstitutions> findAllReportedInstitutions() {
    return repository.findByDeleted(false);
  }

  List<ReportedInstitutions> findByInvestigatorAndStatusNot(
      User investigator, ReportedInstitutionsStatus status) {
    return repository.findByInvestigatorAndStatusNot(investigator, status);
  }

  private void sendRefeNumberToReport(ReportedInstitutions reportedInstitution) {

    try {

      String welcome =
          "<p>Dear #NAME#,</p>"
              + BR
              + "<p>I hope this message finds you well."
              + " We would like to inform you that an "
              + "Investigator will be processing your report. "
              + "Your Reference Number for this matter is: "
              + reportedInstitution.getRefNumber()
              + "</p>"
              + BR;
      welcome =
          welcome.replace(
              "#NAME#",
              reportedInstitution.getReporterName()
                  + " "
                  + reportedInstitution.getReporterSurname());
      Mail mail = new Mail();
      mail.setContent(welcome);
      mail.setFrom("info@schools.co.za");
      String[] to = {reportedInstitution.getReporterEmail()};
      mail.setTo(to);
      mail.setSubject(
          "Investigation Notification - Reference Number: " + reportedInstitution.getRefNumber());
      mailSender.sendHtmlEmil(mail);
    } catch (Exception e) {
      log.info("Error: ", e);
    }
  }

  public User getInvestigator() {
    User user = null;
    Role investigatoRole = roleService.findByCode("ROLE_INV");
    if (investigatoRole != null) {
      List<UserRole> userRoleList = userRoleService.findByRole(investigatoRole);
      if (userRoleList != null && !userRoleList.isEmpty()) {
        long count = repository.countByInvestigator(userRoleList.get(0).getUser());
        user = userRoleList.get(0).getUser();
        userRoleList.remove(userRoleList.get(0));
        for (UserRole ur : userRoleList) {
          long tempCount = repository.countByInvestigator(ur.getUser());
          if (tempCount < count) {
            count = tempCount;
            user = ur.getUser();
          }
        }
      }
    }
    return user;
  }

  private void sendEmailNotificationToInvestigator(User u) {

    try {
      String welcome =
          "<p>Dear #NAME#,</p>"
              + BR
              + "<p>I trust this message finds you well. "
              + "We would like to inform you that a new institution "
              + "report has been assigned to you. Kindly log in to your "
              + "account and take the necessary actions regarding the report.<b>"
              + BR;
      welcome = welcome.replace("#NAME#", u.getName() + " " + u.getSurname());
      Mail mail = new Mail();
      mail.setContent(welcome);
      mail.setFrom("info@schools.co.za");
      String[] to = {u.getEmail()};
      mail.setTo(to);
      mail.setSubject("New Institution Report Assignment");
      mailSender.sendHtmlEmil(mail);
    } catch (Exception e) {
      log.info("Error: ", e);
    }
  }
}
