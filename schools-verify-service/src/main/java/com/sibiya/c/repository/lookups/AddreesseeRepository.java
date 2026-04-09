package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.Addreessee;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AddreesseeRepository extends JpaRepository<Addreessee, Integer> {

  Addreessee findById(Long parseLong);

  List<Addreessee> findByDescriptionStartingWith(String description);

  Addreessee findByDescription(String description);
}
