package com.sibiya.c.service;

import com.sibiya.c.constants.AppConstants;
import com.sibiya.c.mail.MailSender;
import com.sibiya.c.model.dto.ContactUsRequest;
import com.sibiya.c.model.dto.Mail;
import com.sibiya.c.model.entities.ContactUs;
import com.sibiya.c.model.lookups.AppConfig;
import com.sibiya.c.repository.entities.ContactUsRepository;
import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ContactUsService {

  private final ContactUsRepository repository;

  private final MailSender mailSender;

  private final AppConfigService appConfigService;

  @Autowired
  public ContactUsService(
      ContactUsRepository repository, MailSender mailSender, AppConfigService appConfigService) {
    this.repository = repository;
    this.mailSender = mailSender;
    this.appConfigService = appConfigService;
  }

  private static Mail getMail(String welcome, List<AppConfig> contactUsList) {
    Mail mail = new Mail();
    mail.setContent(welcome);
    mail.setFrom(AppConstants.FROM_EMAIL);
    List<String> toList = new ArrayList<>();
    if (contactUsList != null && !contactUsList.isEmpty()) {
      for (AppConfig appConfig : contactUsList) {
        toList.add(appConfig.getDescription().trim());
      }
    } else {
      toList.add(AppConstants.DEFAULT_RECIPIENT_EMAIL);
    }
    String[] to = new String[toList.size()];
    to = toList.toArray(to);
    mail.setTo(to);
    mail.setSubject("School Verify Contact us");
    return mail;
  }

  public void sendContactUsMessage(ContactUsRequest contactUsRequest) {
    String phone = contactUsRequest.getCellNumber();
    if (phone.startsWith("+27")) {
      phone = "0" + phone.substring(3);
    }
    ContactUs contactUs = new ContactUs();

    contactUs.setCreateDate(new java.util.Date());
    contactUs.setLastUpdateDate(contactUs.getCreateDate());
    contactUs.setFullName(contactUsRequest.getFullName());
    contactUs.setEmail(contactUsRequest.getEmail());
    contactUs.setPhoneNumber(phone);
    contactUs.setMessage(contactUsRequest.getMessage());

    repository.save(contactUs);
    sendEmailToAdmin(contactUs);
    sendConfirmationEmail(contactUs);
  }

  private void sendConfirmationEmail(ContactUs contactUs) {
    String welcome =
        "<p>Dear "
            + contactUs.getFullName()
            + ",</p>"
            + "<p>We appreciate you taking the time to contact us. "
            + "We have received your message and would like to thank "
            + "you for bringing this to our attention.</p>"
            + "<p>Please be assured that we are reviewing your message and if need be, "
            + "we will respond as soon as possible. In the meantime, if you have any "
            + "additional information that may be relevant to your inquiry,"
            + " please do not hesitate to contact us.</p>";

    Mail mail = new Mail();
    mail.setContent(welcome);
    mail.setFrom(AppConstants.FROM_EMAIL);
    String[] to = {contactUs.getEmail()};
    mail.setTo(to);
    mail.setSubject("Thank you for Contacting us");
    mailSender.saveEmail(mail);
  }

  private void sendEmailToAdmin(ContactUs contactUs) {
    String closingLiTag = "</li>";
    List<AppConfig> contactUsList = appConfigService.findByCode("CONTACT_US");
    String welcome =
        "<p>Dear Administrator,</p>"
            + "<p>I trust this message finds you well. "
            + "I would like to inform you that a new message "
            + "has been submitted via the Contact Us form on the "
            + "School Verify website/app. Below are the details "
            + "of the submission:</p>\n"
            + "<ul>"
            + "<li><strong>Full Name:</strong> "
            + contactUs.getFullName()
            + closingLiTag
            + "<li><strong>Email:</strong> "
            + contactUs.getEmail()
            + closingLiTag
            + "<li><strong>Phone Number:</strong> "
            + contactUs.getPhoneNumber()
            + closingLiTag
            + "<li><strong>Message:</strong> "
            + contactUs.getMessage()
            + closingLiTag
            + "</ul>"
            + "<p>Please take the necessary actions and respond to "
            + "this message at your earliest convenience, should it be required.</p>"
            + "<p>Thank you for your prompt attention to this matter.</p>";
    Mail mail = getMail(welcome, contactUsList);
    mailSender.saveEmail(mail);
  }
}
