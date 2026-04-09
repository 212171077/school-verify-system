package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.Specialisation;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SpecialisationRepository extends JpaRepository<Specialisation, Integer> {

  Specialisation findById(Long parseLong);

  List<Specialisation> findByDescriptionStartingWith(String description);

  Specialisation findByDescription(String description);
}
