package com.sibiya.c.scheduler;

import com.sibiya.c.mail.MailSender;
import com.sibiya.c.service.InstitutionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class ScheduledTasks {
  /**
   * <a
   * href="https://www.callicoder.com/spring-boot-task-scheduling-with-scheduled-annotation/">Tutorial
   * Link 1</a> <a
   * href="https://dzone.com/articles/running-on-time-with-springs-scheduled-tasks">Tutorial Link
   * 2</a>
   */
  private final MailSender mailSender;

  private final InstitutionService institutionService;

  @Autowired
  public ScheduledTasks(MailSender mailSender, InstitutionService institutionService) {
    this.mailSender = mailSender;
    this.institutionService = institutionService;
  }

  /**
   * @Scheduled(cron = "[Seconds] [Minutes] [Hours] [Day of month] [Month] [Day of week] [Year]")
   * -------------------------------------------------------------------------------------------- @Scheduled(cron
   * = "0 * * * * ?")=Task will be executed every minute @Scheduled(cron = "0 0 12 * * ?")=Fires at
   * 12 PM every day @Scheduled(cron = "0 15 10 * * ? 2005")=Fires at 10:15 AM every day in the year
   * 2005 @Scheduled(cron = "0/20 * * * * ?")=Fires every 20 seconds
   * --------------------------------------------------------------------------------------------
   */
  @Scheduled(fixedDelay = 2000)
  public void scheduleTaskWithFixedDelay() {
    mailSender.sendEmailContent();
  }

  @Scheduled(fixedRate = 1800000) // 30 minutes in milliseconds
  public void evictCache() {
    // This method will be executed every 30 minutes to refresh the cache
    // The @CacheEvict annotation will clear the cache
    institutionService.evictCache();
    institutionService.findAllInstitutions();
  }
}
