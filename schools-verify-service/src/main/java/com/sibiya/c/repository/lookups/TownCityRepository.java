package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.TownCity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TownCityRepository extends JpaRepository<TownCity, Integer> {

  TownCity findById(Long parseLong);

  List<TownCity> findByDescriptionStartingWith(String description);

  TownCity findByDescription(String description);
}
