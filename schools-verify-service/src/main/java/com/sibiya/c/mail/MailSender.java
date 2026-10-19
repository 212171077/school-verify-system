package com.sibiya.c.mail;

import com.sibiya.c.constants.AppConstants;
import com.sibiya.c.exeption.MailSenderException;
import com.sibiya.c.model.dto.Mail;
import com.sibiya.c.model.entities.EmailContent;
import com.sibiya.c.model.entities.MailLog;
import com.sibiya.c.service.EmailContentService;
import com.sibiya.c.service.MailLogService;
import java.io.File;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import javax.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.logging.Log;
import org.apache.commons.logging.LogFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

@Slf4j
@Service
public class MailSender {

  protected final Log logger = LogFactory.getLog(this.getClass());
  private final TemplateEngine templateEngine;
  private final MailLogService mailLogService;
  private final EmailContentService emailContentService;
  private final JavaMailSender emailSender;

  @Autowired
  public MailSender(
      TemplateEngine templateEngine,
      MailLogService mailLogService,
      EmailContentService emailContentService,
      JavaMailSender emailSender) {
    this.templateEngine = templateEngine;
    this.mailLogService = mailLogService;
    this.emailContentService = emailContentService;
    this.emailSender = emailSender;
  }

  public void saveEmail(Mail mail) {
    try {

      EmailContent emailContent =
          EmailContent.builder()
              .fromEmail(mail.getFrom())
              .toEmail(getToEmails(mail))
              .ccEmails(getCCEmails(mail))
              .subject(mail.getSubject())
              .contentMssg(mail.getContent())
              .errorMessage("")
              .build();
      emailContentService.saveEmailContent(emailContent);
    } catch (Exception e) {
      logger.error(AppConstants.ERROR_LOG, e);
    }
  }

  public void sendHtmlEmil(Mail mail) throws MailSenderException {
    sendHtmlEmail(mail, true);
  }

  /** Send a one-time anonymous-report reference without persisting the recipient in mail logs. */
  public void sendPrivateAcknowledgment(Mail mail) throws MailSenderException {
    sendHtmlEmail(mail, false);
  }

  private void sendHtmlEmail(Mail mail, boolean auditRecipient) throws MailSenderException {
    logger.info("***************SEND HTML EMIL*****************");
    try {
      MimeMessage message = emailSender.createMimeMessage();
      MimeMessageHelper helper = new MimeMessageHelper(message, true);

      helper.setSubject(mail.getSubject());
      helper.setText(generateMailHtml(mail.getContent(), mail.getSubject()), true);
      helper.setTo(mail.getTo());
      //helper.setTo("venussibiya@gmail.com");
      helper.setFrom(mail.getFrom());
      if (mail.getCc() != null && mail.getCc().length > 0 && !mail.getCc()[0].isEmpty()) {
        helper.setCc(mail.getCc());
      }

      if (mail.getAttachments() != null && !mail.getAttachments().isEmpty()) {
        for (FileSystemResource attachment : mail.getAttachments()) {
          File file = attachment.getFile();
          helper.addAttachment(file.getName(), file);
        }
      }

      emailSender.send(message);
      if (!auditRecipient) return;
      MailLog mailLog =
          new MailLog(
              mail.getFrom(),
              getToEmails(mail),
              getCCEmails(mail),
              mail.getSubject(),
              mail.getContent(),
              false,
              "");
      mailLogService.saveMailLog(mailLog);
    } catch (Exception e) {
      if (!auditRecipient) {
        logger.warn("Private acknowledgment delivery failed");
        throw new MailSenderException("Unable to send private acknowledgment");
      }
      try {
        MailLog mailLog =
            new MailLog(
                mail.getFrom(),
                getToEmails(mail),
                getCCEmails(mail),
                mail.getSubject(),
                mail.getContent(),
                true,
                e.getMessage());
        mailLogService.saveMailLog(mailLog);
        logger.info("");
      } catch (Exception e1) {
        logger.error(AppConstants.ERROR_LOG, e);
      }
      logger.error(AppConstants.ERROR_LOG, e);
      throw new MailSenderException(
          "We are unable to send email at the moment. Error Message: ".concat(e.getMessage()), e);
    }
  }


  private volatile boolean emailSendingBlocked = false;

  private static boolean isNonRetryableMailError(Throwable error) {
    for (Throwable t = error; t != null; t = t.getCause()) {
      String name = t.getClass().getName();
      String msg = t.getMessage();
      if (name.endsWith("AuthenticationFailedException")
          || name.endsWith("MailAuthenticationException")
          || (msg != null
              && (msg.contains("AuthenticationFailedException")
                  || msg.contains("Too many login attempts")))) {
        return true;
      }
    }
    return false;
  }

  private void blockEmailSending(Exception e) {
    emailSendingBlocked = true;
    logger.error(
        "Non-retryable email error. Email scheduler blocked until application restart: "
            + e.getMessage());
  }

  public void sendEmailContent() {
    if (emailSendingBlocked) {
      return;
    }

    try {
      List<EmailContent> emailContentList = emailContentService.findTop100OrderByIdDesc();
      List<EmailContent> sentEmailContentList = new ArrayList<>();
      if (!emailContentList.isEmpty()) {
        for (EmailContent emailContent : emailContentList) {
          Mail mail = buildMail(emailContent);
          sendEmail(emailContent, mail, sentEmailContentList);
          if (emailSendingBlocked) {
            break;
          }
        }
        emailContentService.deleteAllEmailContent(sentEmailContentList);
      }
    } catch (Exception e) {
      logger.info("Error when sending emails: ".concat(e.getMessage()));
    }
  }

  private void sendEmail(
      EmailContent emailContent, Mail mail, List<EmailContent> sentEmailContentList) {
    try {
      sendHtmlEmil(mail);
      sentEmailContentList.add(emailContent);
    } catch (Exception e) {
      logger.info(
          "Error when sending email with ID "
              + emailContent.getId()
              + ": ".concat(String.valueOf(e.getMessage())));
      if (isNonRetryableMailError(e)) {
        blockEmailSending(e);
        return;
      }
      if (e.getMessage() != null && e.getMessage().contains("is not a valid RFC-5321 address")) {
        MailLog mailLog =
            new MailLog(
                mail.getFrom(),
                getToEmails(mail),
                getCCEmails(mail),
                mail.getSubject(),
                mail.getContent(),
                true,
                "Error Message: ".concat(e.getMessage()));
        mailLogService.saveMailLog(mailLog);
        sentEmailContentList.add(emailContent);
      } else {
        emailContent.setErrorMessage("Error Message: ".concat(e.getMessage()));
        emailContentService.saveEmailContent(emailContent);
      }
    }
  }

  private Mail buildMail(EmailContent emailContent) {
    Mail mail = new Mail();
    mail.setContent(emailContent.getContentMssg());
    mail.setFrom(emailContent.getFromEmail());
    mail.setTo(buildStringArray(emailContent.getToEmail()));
    mail.setSubject(emailContent.getSubject());
    if (emailContent.getCcEmails() != null && !emailContent.getCcEmails().isEmpty()) {
      mail.setCc(buildStringArray(emailContent.getCcEmails()));
    }
    return mail;
  }

  private String[] buildStringArray(String value) {
    if (value != null) {
      return value.split(" ");
    } else {
      return new String[0];
    }
  }

  public String generateMailHtml(String body, String title) {
    final String templateFileName = "content"; // Name of the HTML template file without extension

    String output =
        this.templateEngine.process(templateFileName, new Context(Locale.getDefault(), null));

    output = output.replace("{BODY}", body);
    output = output.replace("{TITLE}", title);
    return output;
  }

  public String getCCEmails(Mail mail) {
    StringBuilder emails = new StringBuilder();
    if (mail != null && mail.getCc() != null) {
      for (String em : mail.getCc()) {
        emails.append(em).append(" ");
      }
    }
    return emails.toString();
  }

  public String getToEmails(Mail mail) {
    StringBuilder emails = new StringBuilder();
    if (mail != null && mail.getTo() != null) {
      for (String em : mail.getTo()) {
        emails.append(em).append(" ");
      }
    }
    return emails.toString();
  }
}
