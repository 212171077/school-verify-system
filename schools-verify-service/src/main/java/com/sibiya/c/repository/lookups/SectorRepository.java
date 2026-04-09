package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.Sector;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SectorRepository extends JpaRepository<Sector, Integer> {

  Sector findById(Long parseLong);

  List<Sector> findByDescriptionStartingWith(String description);

  Sector findByDescription(String description);
}
