package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.DeptMunName;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DeptMunNameRepository extends JpaRepository<DeptMunName, Integer> {

  DeptMunName findById(Long parseLong);

  List<DeptMunName> findByDescriptionStartingWith(String description);

  DeptMunName findByDescription(String description);
}
