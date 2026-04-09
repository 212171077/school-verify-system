package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.Circuit;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CircuitRepository extends JpaRepository<Circuit, Integer> {

  Circuit findById(Long parseLong);

  List<Circuit> findByDescriptionStartingWith(String description);

  Circuit findByDescription(String description);
}
