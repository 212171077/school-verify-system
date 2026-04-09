package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.lookups.AppConfig;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AppConfigRepository extends JpaRepository<AppConfig, Integer> {
  AppConfig findById(Long parseLong);

  List<AppConfig> findByCode(String code);
}
