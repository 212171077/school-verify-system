package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.ExamCentre;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ExamCentreRepository extends JpaRepository<ExamCentre, Integer> {

  ExamCentre findById(Long parseLong);

  List<ExamCentre> findByDescriptionStartingWith(String description);

  ExamCentre findByDescription(String description);
}
