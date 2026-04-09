package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.LocalMunName;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LocalMunNameRepository extends JpaRepository<LocalMunName, Integer> {

  LocalMunName findById(Long parseLong);

  List<LocalMunName> findByDescriptionStartingWith(String description);

  LocalMunName findByDescription(String description);
}
