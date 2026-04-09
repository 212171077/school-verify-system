package com.sibiya.c.repository.entities;

import com.sibiya.c.model.entities.EmailContent;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EmailContentRepository extends JpaRepository<EmailContent, Integer> {

  EmailContent findById(Long parseLong);

  List<EmailContent> findTop100ByOrderByIdDesc();
}
