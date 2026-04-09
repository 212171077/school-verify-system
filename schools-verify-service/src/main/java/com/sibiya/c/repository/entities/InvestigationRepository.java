package com.sibiya.c.repository.entities;

import com.sibiya.c.model.entities.Investigation;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InvestigationRepository extends JpaRepository<Investigation, Long> {
  Investigation findByIdAndDeleted(Long parseLong, boolean deleted);
}
