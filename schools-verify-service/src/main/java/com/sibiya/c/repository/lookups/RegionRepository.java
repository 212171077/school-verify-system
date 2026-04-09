package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.Region;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RegionRepository extends JpaRepository<Region, Integer> {

  Region findById(Long parseLong);

  List<Region> findByDescriptionStartingWith(String description);

  Region findByDescription(String description);
}
