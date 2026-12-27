package com.sibiya.c.repository.entities;

import com.sibiya.c.model.entities.Institution;
import com.sibiya.c.model.entities.User;
import com.sibiya.c.model.enums.InstStatusEnum;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InstitutionRepository extends JpaRepository<Institution, Integer> {

  Institution findById(Long parseLong);

  Institution findByUuidAndDeleted(String uuid, boolean deleted);

  List<Institution> findByNatEmisIgnoreCaseAndDeleted(String natEmis, boolean deleted);

  List<Institution> findByOfficialInstitutionNameStartingWith(String description);

  long countByInstStatusEnum(InstStatusEnum instStatus);

  long countBySupervisorAndDeleted(User investigator, boolean deleted);

  List<Institution> findByDeleted(boolean deleted);
}
