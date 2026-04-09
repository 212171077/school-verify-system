package com.sibiya.c.repository.entities;

import com.sibiya.c.model.entities.LearnersAndEducators;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface LearnersAndEducatorsRepository
    extends JpaRepository<LearnersAndEducators, Integer> {

  LearnersAndEducators findById(Long parseLong);

  @Query("SELECT SUM(learners) FROM LearnersAndEducators o WHERE o.year =:year")
  Long totalLearners(@Param("year") Integer year);

  @Query("SELECT SUM(educators) FROM LearnersAndEducators o WHERE o.year =:year")
  Long totalEducators(@Param("year") Integer year);
}
