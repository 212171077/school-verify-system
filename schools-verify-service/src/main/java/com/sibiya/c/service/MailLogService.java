package com.sibiya.c.service;

import com.sibiya.c.model.entities.MailLog;
import com.sibiya.c.repository.entities.MailLogRepository;
import java.util.Date;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class MailLogService {
  private final MailLogRepository repository;

  @Autowired
  public MailLogService(MailLogRepository repository) {
    this.repository = repository;
  }

  public void saveMailLog(MailLog mailLog) {
    if (mailLog.getId() == null) {
      mailLog.setCreateDate(new Date());
    } else {
      mailLog.setLastUpdateDate(new Date());
    }
    repository.save(mailLog);
  }

  public MailLog findById(Long parseLong) {
    return repository.findById(parseLong);
  }
}
