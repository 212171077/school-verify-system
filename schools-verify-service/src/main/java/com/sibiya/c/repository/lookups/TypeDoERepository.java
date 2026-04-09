package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.TypeDoE;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TypeDoERepository extends JpaRepository<TypeDoE, Integer> {

  TypeDoE findById(Long parseLong);

  List<TypeDoE> findByDescriptionStartingWith(String description);

  TypeDoE findByDescription(String description);
}
