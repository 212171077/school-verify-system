package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.entities.Role;
import com.sibiya.c.model.lookups.RejectReason;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RejectReasonRepository extends JpaRepository<RejectReason, Integer> {

  Role findById(Long parseLong);

  List<Role> findByDescriptionStartingWith(String description);

  Role findByCode(String code);

  List<RejectReason> findByDeleted(boolean b);

  RejectReason findByIdAndDeleted(Long parseLong, boolean b);
}
