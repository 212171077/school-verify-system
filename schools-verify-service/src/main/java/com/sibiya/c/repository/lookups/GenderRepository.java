package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.Gender;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface GenderRepository extends JpaRepository<Gender, Long> {
  Optional<Gender> findById(Long parseLong);

  Gender findByDescription(String name);
}
