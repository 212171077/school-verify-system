package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.Title;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TitleRepository extends JpaRepository<Title, Long> {
  Boolean existsByDescription(String description);

  Title findByDescription(String description);
}
