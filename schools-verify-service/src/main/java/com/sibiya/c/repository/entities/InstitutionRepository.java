package com.sibiya.c.repository.entities;

import com.sibiya.c.model.entities.Institution;
import com.sibiya.c.model.entities.User;
import com.sibiya.c.model.enums.InstStatusEnum;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import javax.persistence.LockModeType;
import org.springframework.stereotype.Repository;

@Repository
public interface InstitutionRepository extends JpaRepository<Institution, Integer> {

  Institution findById(Long parseLong);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select i from Institution i where i.id = :id and i.deleted = false")
  Institution findActiveForUpdate(@Param("id") Long id);

  Institution findByUuidAndDeleted(String uuid, boolean deleted);

  List<Institution> findByNatEmisIgnoreCaseAndDeleted(String natEmis, boolean deleted);

  List<Institution> findByOfficialInstitutionNameStartingWith(String description);

  long countByInstStatusEnum(InstStatusEnum instStatus);

  long countBySupervisorAndDeleted(User investigator, boolean deleted);

  List<Institution> findByDeleted(boolean deleted);
}
