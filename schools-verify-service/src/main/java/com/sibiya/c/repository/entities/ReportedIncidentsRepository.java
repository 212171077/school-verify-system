package com.sibiya.c.repository.entities;

import com.sibiya.c.model.entities.ReportedIncidents;
import com.sibiya.c.model.entities.User;
import com.sibiya.c.model.enums.ReportedInstitutionsStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ReportedIncidentsRepository extends JpaRepository<ReportedIncidents, Integer> {

  ReportedIncidents findById(Long parseLong);

  long countByInvestigator(User investigator);

  ReportedIncidents findByRefNumber(String refNumber);

  long countByStatus(ReportedInstitutionsStatus status);
}
