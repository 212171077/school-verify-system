package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.Suburb;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SuburbRepository extends JpaRepository<Suburb, Integer> {

  Suburb findById(Long parseLong);

  List<Suburb> findByDescriptionStartingWith(String description);

  List<Suburb> findByDescription(String description);
}
