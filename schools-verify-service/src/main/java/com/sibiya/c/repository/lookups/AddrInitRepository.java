package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.AddrInit;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AddrInitRepository extends JpaRepository<AddrInit, Integer> {

  AddrInit findById(Long parseLong);

  List<AddrInit> findByDescriptionStartingWith(String description);

  AddrInit findByDescription(String description);
}
