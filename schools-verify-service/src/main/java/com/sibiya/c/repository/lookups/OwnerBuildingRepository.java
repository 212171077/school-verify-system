package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.OwnerBuilding;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OwnerBuildingRepository extends JpaRepository<OwnerBuilding, Integer> {

  OwnerBuilding findById(Long parseLong);

  List<OwnerBuilding> findByDescriptionStartingWith(String description);

  OwnerBuilding findByDescription(String description);
}
