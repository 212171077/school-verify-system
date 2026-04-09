package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.Ward;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface WardRepository extends JpaRepository<Ward, Integer> {

  Ward findById(Long parseLong);

  List<Ward> findByDescriptionStartingWith(String description);

  Ward findByDescription(String description);
}
