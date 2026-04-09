package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.TownshipVillage;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TownshipVillageRepository extends JpaRepository<TownshipVillage, Integer> {

  TownshipVillage findById(Long parseLong);

  List<TownshipVillage> findByDescriptionStartingWith(String description);

  TownshipVillage findByDescription(String description);
}
