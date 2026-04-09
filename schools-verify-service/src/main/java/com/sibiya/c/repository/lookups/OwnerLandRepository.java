package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.OwnerLand;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OwnerLandRepository extends JpaRepository<OwnerLand, Integer> {

  OwnerLand findById(Long parseLong);

  List<OwnerLand> findByDescriptionStartingWith(String description);

  OwnerLand findByDescription(String description);
}
