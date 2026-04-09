package com.sibiya.c.repository.entities;

import com.sibiya.c.model.entities.GautengSchoolImport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface GautengSchoolImportRepository extends JpaRepository<GautengSchoolImport, Integer> {

  GautengSchoolImport findById(Long parseLong);
}
