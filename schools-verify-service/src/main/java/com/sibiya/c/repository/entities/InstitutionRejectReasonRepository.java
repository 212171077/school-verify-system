package com.sibiya.c.repository.entities;

import com.sibiya.c.model.entities.Institution;
import com.sibiya.c.model.entities.InstitutionRejectReason;
import com.sibiya.c.model.lookups.RejectReason;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InstitutionRejectReasonRepository
    extends JpaRepository<InstitutionRejectReason, Integer> {

  InstitutionRejectReason findById(Long parseLong);

  List<InstitutionRejectReason> findByInstitution(Institution institution);

  long countByRejectReason(RejectReason rejectReason);
}
