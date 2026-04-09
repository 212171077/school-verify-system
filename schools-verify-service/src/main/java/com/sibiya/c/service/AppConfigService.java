package com.sibiya.c.service;

import com.sibiya.c.model.lookups.AppConfig;
import com.sibiya.c.repository.lookups.AppConfigRepository;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

@Service
public class AppConfigService {
  private final AppConfigRepository repository;

  @Autowired
  public AppConfigService(AppConfigRepository repository) {
    this.repository = repository;
  }

  public AppConfig findById(Long parseLong) {
    return repository.findById(parseLong);
  }

  public List<AppConfig> findByCode(String code) {
    return repository.findByCode(code);
  }

  @Cacheable("app_configs")
  public List<AppConfig> findAllAppConfig() {
    return repository.findAll();
  }
}
