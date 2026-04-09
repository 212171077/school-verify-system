package com.sibiya.c.repository.entities;

import com.sibiya.c.model.entities.ReportedInstitutions;
import com.sibiya.c.model.entities.User;
import com.sibiya.c.model.enums.ReportedInstitutionsStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ReportedInstitutionsRepository
    extends JpaRepository<ReportedInstitutions, Integer> {

  ReportedInstitutions findById(Long parseLong);

  long countByInvestigator(User investigator);

  ReportedInstitutions findByRefNumber(String refNumber);

  long countByStatus(ReportedInstitutionsStatus status);

  List<ReportedInstitutions> findByDeleted(boolean b);

  List<ReportedInstitutions> findByInvestigatorAndStatusNot(
      User investigator, ReportedInstitutionsStatus status);
}
