package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.ExDept;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ExDeptRepository extends JpaRepository<ExDept, Integer> {

  ExDept findById(Long parseLong);

  List<ExDept> findByDescriptionStartingWith(String description);

  ExDept findByDescription(String description);
}
