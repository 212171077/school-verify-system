package com.sibiya.c.service;

import com.sibiya.c.constants.AppConstants;
import com.sibiya.c.mail.MailSender;
import com.sibiya.c.model.dto.*;
import com.sibiya.c.model.entities.ReportedInstitutions;
import com.sibiya.c.model.entities.User;
import com.sibiya.c.model.enums.ApprovalStatusEnum;
import com.sibiya.c.model.enums.ReportedInstitutionsStatus;
import com.sibiya.c.model.lookups.RejectReason;
import com.sibiya.c.repository.entities.UserRepository;
import com.sibiya.c.utils.CommonUtil;
import com.sibiya.c.utils.ConstantUtil;
import java.util.List;
import lombok.AllArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@AllArgsConstructor
@Service
public class AsyncService {
  private static final Logger LOGGER = LoggerFactory.getLogger(AsyncService.class);

  private final BCryptPasswordEncoder bCryptPasswordEncoder = new BCryptPasswordEncoder();
  private final MailSender mailSender;
  private ContactUsService contactUsService;
  private ReportedInstitutionsService reportedInstitutionsService;
  private ReportedIncidentsService reportedIncidentsService;
  private StatisticService statisticService;
  private InstitutionService institutionService;
  private UserRepository userRepository;

  private static String getStatusMessage(ReportedInstitutions reportedInstitution) {
    String statusMssg = "";
    if (ReportedInstitutionsStatus.SUBMITTED == reportedInstitution.getStatus()) {
      statusMssg =
          "<p>We would like to inform you that we have received your report regarding the institution in question. "
              + "Our team is currently reviewing the provided information and conducting a thorough investigation. "
              + "We appreciate your patience as we work diligently to assess the situation.</p>";
    } else if (ReportedInstitutionsStatus.UNDER_INVESTIGATION == reportedInstitution.getStatus()) {
      statusMssg =
          "<p>We want to assure you that our team is actively investigating the reported institution. "
              + "We are thoroughly examining the details and gathering necessary information to address "
              + "the issue at hand. Please be assured that we take this matter seriously and are committed "
              + "to resolving it as quickly as possible.</p>";
    } else if (ReportedInstitutionsStatus.INVESTIGATION_PENDING
        == reportedInstitution.getStatus()) {
      statusMssg =
          "<p>We wanted to inform you that our team has received your report regarding the institution. "
              + "We appreciate your vigilance in bringing this matter to our attention. Our investigators "
              + "are currently reviewing the details provided, and we assure you that "
              + "your concerns are being taken seriously.</p>";
    } else if (ReportedInstitutionsStatus.CLOSED == reportedInstitution.getStatus()) {
      statusMssg =
          "<p>We want to inform you that the investigation into the reported institution has been completed. "
              + "Based on the findings and assessment, we have taken appropriate actions to address the reported concerns. "
              + "The reported institution has been thoroughly reviewed, and necessary measures have been implemented to "
              + "ensure the integrity and compliance of our institution.</p>";
    }
    return statusMssg;
  }

  @Async
  public void contactUs(ContactUsRequest request) {
    try {
      contactUsService.sendContactUsMessage(request);
      LOGGER.info("Contact us message sent.");
    } catch (Exception e) {
      LOGGER.error(
          "Error when saving contact us message. Error: {}, Request Details: {}",
          e.getMessage(),
          request);
    }
  }

  @Async
  public void reportBogusInstitution(ReportInstitutionRequest request) {
    try {
      reportedInstitutionsService.submitReportedInstitutions(request);
      LOGGER.info("Bogus institution reported.");
    } catch (Exception e) {
      LOGGER.error(
          "Error when reporting institution. Error: {}, Request Details: {}",
          e.getMessage(),
          request);
    }
  }

  @Async
  public void reportIncident(ReportIncidentRequest request) {
    try {
      reportedIncidentsService.submitReportedIncident(request);
      LOGGER.info("Incident reported.");
    } catch (Exception e) {
      LOGGER.error(
          "Error when reporting incident. Error: {}, Request Details: {}", e.getMessage(), request);
    }
  }

  @Async
  public void saveStatistic(StatisticRequest request) {
    try {
      statisticService.saveStatistic(request);
      LOGGER.info("Statistic saved.");
    } catch (Exception e) {
      LOGGER.error(
          "Error when saving statistic. Error: {}, Request Details: {}", e.getMessage(), request);
    }
  }

  @Async
  public void registerSchool(RegisterInstitutionRequest request) {
    try {
      institutionService.createOrUpdateInstitution(
          request, ApprovalStatusEnum.REGISTRATION_IN_PROGRESS);
      LOGGER.info("School registered.");
    } catch (Exception e) {
      LOGGER.error(
          "Error when registering school. Error: {}, Request Details: {}", e.getMessage(), request);
    }
  }

  @Async
  public void sendApprovedInstitutionEmail(User u, String instName) {

    try {
      String welcome =
          "<p>Dear #NAME#,</p>"
              + "<p>Congratulations! We are delighted to inform you that the registration for "
              + instName
              + " has been officially approved by our team.</p>"
              + "<p>Your application has met all the required standards. "
              + "Thank you for your commitment to quality education.</p>";

      welcome = welcome.replaceAll("#NAME#", u.getName() + " " + u.getSurname());
      Mail mail = new Mail();
      mail.setContent(welcome);
      mail.setFrom("info@schoolverify.co.za");
      String[] to = {u.getEmail()};
      mail.setTo(to);
      mail.setSubject("School Approved");
      mail.setCc(to);
      mailSender.saveEmail(mail);
    } catch (Exception e) {
      LOGGER.error("Error ", e);
    }
  }

  @Async
  public void sendRejectedInstitutionEmail(
      User u, String instName, List<RejectReason> rejectReasons) {
    try {
      StringBuilder rejectReason = new StringBuilder("<ul>");
      for (RejectReason reason : rejectReasons) {
        rejectReason
            .append("<li>" + "<strong>")
            .append(reason.getDescription())
            .append("</strong>")
            .append("</li>");
      }
      rejectReason.append("</ul>");

      String welcome =
          "<p>Dear #NAME#,</p>"
              + "<p>We regret to inform you that "
              + instName
              + " registration  on School verify "
              + " has been rejected.</p>"
              + "<p>Our team carefully evaluated your application and determined that it does not "
              + "meet our requirements for registration. The reasons for the rejection are as follows:</p>"
              + rejectReason
              + "<p>I understand that this news may be disappointing, and I want to assure you that we "
              + "thoroughly reviewed your application and came to this decision after careful consideration.</p>"
              + "<p>If you have any questions or concerns about this decision, please feel free to contact us. "
              + "We will be happy to provide you with additional information regarding the reasons for the rejection "
              + "and any steps you can take to improve your chances of successful registration in the future.</p>";

      welcome = welcome.replaceAll("#NAME#", u.getName() + " " + u.getSurname());
      Mail mail = new Mail();
      mail.setContent(welcome);
      mail.setFrom("info@schoolverify.co.za");
      String[] to = {u.getEmail()};
      mail.setTo(to);
      mail.setSubject("School Rejected");
      mail.setCc(to);
      mailSender.saveEmail(mail);
    } catch (Exception e) {
      LOGGER.error("Error", e);
    }
  }

  @Async
  public void saveReportedInstitutionEmail(ReportedInstitutions reportedInstitution) {
    String closingLiTag = "</li>";
    String investigation;
    if (reportedInstitution.getInvestigatorFeedback() == null
        || reportedInstitution.getInvestigatorFeedback().isEmpty()) {
      investigation = "No specific feedback or comments provided at this time.";
    } else {
      investigation = reportedInstitution.getInvestigatorFeedback();
    }
    String message =
        "<p>Dear #NAME#,</p>"
            + "<p>We hope this email finds you well. We would like to "
            + "provide you with an update on the status of the reported "
            + "institution. Here are the details:</p>"
            + "<ul>"
            + "<li><strong>Status: </strong>"
            + reportedInstitution.getStatus().getFriendlyName()
            + closingLiTag
            + "<li><strong>Reference Number: </strong>"
            + reportedInstitution.getRefNumber()
            + closingLiTag
            + "<li><strong>Reported Date: </strong>"
            + AppConstants.SDF.format(reportedInstitution.getCreateDate())
            + closingLiTag
            + "<li><strong>Last Updated Date: </strong>"
            + (reportedInstitution.getLastUpdateDate() != null
                ? AppConstants.SDF.format(reportedInstitution.getLastUpdateDate())
                : AppConstants.SDF.format(reportedInstitution.getCreateDate()))
            + closingLiTag
            + "<li><strong>Investigator Feedback: </strong></li>"
            + investigation
            + "</ul>"
            + getStatusMessage(reportedInstitution)
            + "<p>Thank you for bringing this matter to our attention, "
            + "and we value your contribution in ensuring the integrity "
            + "of our institution.</p>";
    message =
        message.replace(
            "#NAME#",
            reportedInstitution.getReporterName() + " " + reportedInstitution.getReporterSurname());

    Mail mail = new Mail();

    mail.setContent(message);
    mail.setFrom(AppConstants.FROM_EMAIL);
    String[] to = {reportedInstitution.getReporterEmail()};
    mail.setTo(to);
    mail.setSubject("Status of Reported Institution");
    mailSender.saveEmail(mail);
  }

  @Async
  public void notifyUserNewPassword(User u) {
    // Generate password
    String pwd = CommonUtil.generatePassword();
    u.setPassword(bCryptPasswordEncoder.encode(pwd));
    u.setChangePassword(true);
    userRepository.save(u);

    String welcome =
        "<p>Dear #NAME#,</p>"
            + "<p>We received your request to reset your password on our website. "
            + "As per your request, we have generated a new password for your account. "
            + "Your new login details are as follow: <p>"
            + "<ul>"
            + "<li><strong>Username: </strong> "
            + u.getUsername()
            + "</li>"
            + "<li><strong>New Password:</strong> "
            + pwd
            + "</li>"
            + "</ul>"
            + "</b></p>"
            + "<p>Please use this password to log in to your account. Once you have "
            + "logged in, you will be prompted to change your password for security "
            + "reasons. Please choose a password that is both secure and easy "
            + "for you to remember.</p>"
            + "<p>If you did not request a password reset, or if you have any issues "
            + "logging in or changing your password, please contact us immediately "
            + "for assistance. We take the security of our user accounts very seriously "
            + "and will work with you to ensure that your account is secure.</p>"
            + "<p>Thank you for being a valued member. "
            + "We look forward to your continued participation and engagement.</p>";
    welcome = welcome.replace("#NAME#", u.getName() + " " + u.getSurname());

    Mail mail = new Mail();

    mail.setContent(welcome);
    mail.setFrom(ConstantUtil.FROM_EMAIL);
    String[] to = {u.getEmail()};
    mail.setTo(to);
    mail.setSubject("New Password for Your Account");
    // mail.setCc(to);
    mailSender.saveEmail(mail);
  }

  @Async
  public void notifyUserPasswordChange(User u, String password) {
    String welcome =
        "<p>Dear #NAME#,</p>We hope this email finds you well. "
            + "We want to inform you that your password has been "
            + "successfully updated for your School Verify account. "
            + "Your new login details are as follow:<p>"
            + "<ul>"
            + "<li><strong>Username: </strong> "
            + u.getUsername()
            + "</li>"
            + "<li><strong>New Password:</strong> "
            + password
            + "</li>"
            + "</ul>"
            + "</b></p>"
            + "<p>If you did not initiate this password change or "
            + "suspect any unauthorized access to your account, please "
            + "contact our support team immediately for further assistance.</p>"
            + "<p>As always, please remember to keep your login credentials "
            + "secure and avoid sharing them with anyone. Our team will "
            + "never ask you to disclose your password or personal "
            + "information via email or any other means.</p>"
            + "<p>Thank you for being a valued member. "
            + "We look forward to your continued participation and engagement.</p>";
    welcome = welcome.replaceAll("#NAME#", u.getName() + " " + u.getSurname());

    Mail mail = new Mail();

    mail.setContent(welcome);
    mail.setFrom(AppConstants.FROM_EMAIL);
    String[] to = {u.getEmail()};
    mail.setTo(to);
    mail.setSubject("Password Updated Successfully");
    mail.setCc(to);
    mailSender.saveEmail(mail);
  }

  @Async
  public void registrationNotification(User u, String plainPass) {

    String welcome =
        "<p>Dear #NAME#,</p>"
            + "<p>We are delighted to inform you that your School Verify "
            + "account has been successfully created. Your account details are as follows:</p>"
            + "<ul>"
            + "<li><strong>Username: </strong> "
            + u.getEmail()
            + "</li>"
            + "<li><strong>Password:</strong> "
            + plainPass
            + "</li>"
            + "</ul>"
            + "<p>Please use these details to log in to your account. "
            + "We recommend that you change your password as soon as "
            + "you log in for security reasons.</p>"
            + "<p>If you have any questions or need assistance with "
            + "your account, please do not hesitate to contact us. "
            + "We are always happy to help you.</p>"
            + "<p>Thank you for joining School Verify. "
            + "We look forward to work with  you.</p>";
    welcome = welcome.replace("#NAME#", u.getName() + " " + u.getSurname());

    Mail mail = new Mail();

    mail.setContent(welcome);
    mail.setFrom(AppConstants.FROM_EMAIL);
    String[] to = {u.getEmail()};
    mail.setTo(to);
    mail.setSubject("School Verify Account Created");
    mail.setCc(to);
    mailSender.saveEmail(mail);
  }
}
