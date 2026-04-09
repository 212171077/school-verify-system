package com.sibiya.c.service;

import com.sibiya.c.model.entities.Role;
import com.sibiya.c.repository.lookups.RoleRepository;
import java.util.Date;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

@Service
public class RoleService {
  private final RoleRepository repository;

  @Autowired
  public RoleService(RoleRepository repository) {
    this.repository = repository;
  }

  public void saveRole(Role role) {
    if (role.getId() == null) {
      role.setCreateDate(new Date());
    } else {
      role.setLastUpdateDate(new Date());
    }
    repository.save(role);
  }

  public void deleteRole(Role role) {
    repository.delete(role);
  }

  public void deleteRoleByID(Integer arg0) {
    repository.deleteById(arg0);
  }

  public List<Role> findAllRole() {
    return repository.findAll();
  }

  public List<Role> findAllRole(Sort s) {
    return repository.findAll(s);
  }

  public Role findById(Long parseLong) {
    return repository.findById(parseLong);
  }

  public List<Role> findByDescriptionStartingWith(String description) {
    return repository.findByDescriptionStartingWith(description);
  }

  public Role findByCode(String code) {
    return repository.findByCode(code);
  }
}
