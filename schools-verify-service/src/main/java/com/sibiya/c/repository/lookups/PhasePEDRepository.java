package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.PhasePED;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PhasePEDRepository extends JpaRepository<PhasePED, Integer> {

  PhasePED findById(Long parseLong);

  List<PhasePED> findByDescriptionStartingWith(String description);

  PhasePED findByDescription(String description);
}
