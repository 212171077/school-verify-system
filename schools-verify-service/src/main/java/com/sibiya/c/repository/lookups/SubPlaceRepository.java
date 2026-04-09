package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.SubPlace;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SubPlaceRepository extends JpaRepository<SubPlace, Integer> {

  SubPlace findById(Long parseLong);

  List<SubPlace> findByDescriptionStartingWith(String description);

  SubPlace findByDescription(String description);
}
