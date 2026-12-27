package com.sibiya.c.service;

import com.sibiya.c.mail.MailSender;
import com.sibiya.c.model.dto.Mail;
import com.sibiya.c.model.dto.ReportIncidentRequest;
import com.sibiya.c.model.entities.*;
import com.sibiya.c.model.enums.ReportedInstitutionsStatus;
import com.sibiya.c.repository.entities.ReportedIncidentsRepository;
import java.util.Date;
import java.util.List;
import java.util.Random;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
public class ReportedIncidentsService {
    private final ReportedIncidentsRepository repository;
    private final MailSender mailSender;
    private final RoleService roleService;
    private final UserRoleService userRoleService;
    Random random = new Random();

    @Autowired
    public ReportedIncidentsService(
            ReportedIncidentsRepository repository,
            MailSender mailSender,
            RoleService roleService,
            UserRoleService userRoleService) {
        this.repository = repository;
        this.mailSender = mailSender;
        this.roleService = roleService;
        this.userRoleService = userRoleService;
    }

    public ReportedIncidents findById(Long id) {
        return repository.findById(id).orElse(null);
    }

    // Bug fix #1: Added @CacheEvict so that any direct call to saveReportedIncidents
    // (e.g. from InvestigationService) also invalidates the cached incident list.
    @CacheEvict(value = "reported_incidents", allEntries = true)
    public void saveReportedIncidents(ReportedIncidents incidents) {
        incidents.setLastUpdateDate(new Date());
        repository.save(incidents);
    }

    public ReportedIncidents findByRefNumber(String refNum) {
        return repository.findByRefNumber(refNum);
    }

    // Bug fix #4: @Transactional ensures both repository.save() calls are atomic.
    // Without it, a failure after the first save leaves a record with no ref number.
    @Transactional
    @CacheEvict(value = "reported_incidents", allEntries = true)
    public void submitReportedIncident(ReportIncidentRequest request) {

        ReportedIncidents incidents = new ReportedIncidents();
        incidents.setCreateDate(new Date());
        incidents.setLastUpdateDate(new Date());
        incidents.setReporterName(request.isAnonymous() ? null : request.getReporterName());
        incidents.setReporterSurname(request.isAnonymous() ? null : request.getReporterSurname());
        incidents.setReporterEmail(request.isAnonymous() ? null : request.getReporterEmail());
        incidents.setReporterCellNumber(request.isAnonymous() ? null : request.getReporterCellNumber());
        incidents.setType(request.getType());
        incidents.setDate(request.getDate());
        incidents.setTime(request.getTime());
        incidents.setLocation(request.getLocation());
        incidents.setDescription(request.getDescription());
        incidents.setImage(request.getImage());
        incidents.setStatus(ReportedInstitutionsStatus.SUBMITTED);
        incidents.setInvestigator(getInvestigator());
        incidents.setAnonymous(request.isAnonymous());

        repository.save(incidents);
        incidents.setRefNumber(getRefNumber() + incidents.getId());
        repository.save(incidents);
        sendReferenceNumberToReport(incidents, request.getReporterEmail());
        if (incidents.getInvestigator() != null) {
            sendEmailNotificationToInvestigator(incidents.getInvestigator(), incidents);
        }
    }

    @Cacheable("reported_incidents")
    public List<ReportedIncidents> findAllReportedIncidents() {
        return repository.findAll();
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

    private void sendReferenceNumberToReport(ReportedIncidents incident, String recipient) {

        try {


            String welcome =
                    "<p>Dear #NAME#,</p>"
                            + "<p>Thank you for reporting the incident.</p>"
                            + "<p>We want to inform you that an investigator will be processing your report regarding the incident you reported. "
                            + "Your Reference Number for this incident report is: "
                            + incident.getRefNumber()
                            + "</p>"
                            + "<p>Details of your report:</p>"
                            + "<ul>"
                            + "<li><strong>Incident Type:</strong> " + incident.getType() + "</li>"
                            + "<li><strong>Date of Incident:</strong> " + incident.getDate() + "</li>"
                            + "<li><strong>Location:</strong> " + incident.getLocation() + "</li>"
                            + "<li><strong>Description:</strong> " + incident.getDescription() + "</li>"
                            + "</ul>"
                            + "<p>We appreciate your help in maintaining the safety and integrity of our school community. "
                            + "Please keep this reference number for future follow-up. You will be contacted regarding the next steps in this process.</p>"
                            + "<p>Best regards,<br>School Investigation Team</p>";



            if (!incident.isAnonymous()) {
                welcome = welcome.replace(
                        "#NAME#",
                        incident.getReporterName()
                                + " "
                                + incident.getReporterSurname());
            } else {
                welcome = welcome.replace(
                        "#NAME#",
                        "Anonymous User");
            }

            Mail mail = new Mail();
            mail.setContent(welcome);
            mail.setFrom("info@schools.co.za");
            String[] to = {recipient};
            mail.setTo(to);
            mail.setSubject(
                    "Incident Report Acknowledgment - Reference Number: " + incident.getRefNumber());
            if (incident.isAnonymous()) {
                mailSender.sendPrivateAcknowledgment(mail);
            } else {
                mailSender.sendHtmlEmil(mail);
            }

        } catch (Exception e) {
            // Do not log anonymous recipient addresses or delivery exception contents.
            if (incident.isAnonymous()) log.warn("Anonymous incident acknowledgment delivery failed");
            else log.info("Error: ", e);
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

    private void sendEmailNotificationToInvestigator(User investigator, ReportedIncidents incident) {

        try {
            String emailContent =
                    "<p>Dear #NAME#,</p>"
                            + "<p>I hope this message finds you well. "
                            + "We would like to inform you that a new incident report has been assigned to you for investigation. "
                            + "Below are the details of the incident:</p>"
                            + "<ul>"
                            + "<li><strong>Incident Type:</strong> " + incident.getType() + "</li>"
                            + "<li><strong>Date of Incident:</strong> " + incident.getDate() + "</li>"
                            + "<li><strong>Location:</strong> " + incident.getLocation() + "</li>"
                            + "<li><strong>Description:</strong> " + incident.getDescription() + "</li>"
                            + "</ul>"
                            + "<p>We kindly ask you to log in to your account and take the necessary actions regarding this report. "
                            + "Your prompt attention to this matter is appreciated.</p>"
                            + "<p>Best regards,<br>Incident Report Team</p>";

            emailContent = emailContent.replace("#NAME#", investigator.getName() + " " + investigator.getSurname());

            Mail mail = new Mail();
            mail.setContent(emailContent);
            mail.setFrom("info@schools.co.za");
            String[] to = {investigator.getEmail()};
            mail.setTo(to);
            mail.setSubject("New Incident Report Assigned - Reference Number: " + incident.getRefNumber());
            mailSender.sendHtmlEmil(mail);

        } catch (Exception e) {
            log.info("Error: ", e);
        }
    }

}
