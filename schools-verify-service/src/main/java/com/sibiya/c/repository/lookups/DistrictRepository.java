package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.District;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DistrictRepository extends JpaRepository<District, Integer> {

  District findById(Long parseLong);

  List<District> findByDescriptionStartingWith(String description);

  District findByDescription(String description);
}
