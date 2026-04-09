package com.sibiya.c.repository.entities;

import com.sibiya.c.model.entities.MailLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MailLogRepository extends JpaRepository<MailLog, Integer> {

  MailLog findById(Long parseLong);
}
