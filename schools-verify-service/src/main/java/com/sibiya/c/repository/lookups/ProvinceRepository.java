package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.Province;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProvinceRepository extends JpaRepository<Province, Integer> {

  Province findById(Long parseLong);

  List<Province> findByDescriptionStartingWith(String description);

  Province findByDescription(String description);

  Province findByCode(String code);
}
