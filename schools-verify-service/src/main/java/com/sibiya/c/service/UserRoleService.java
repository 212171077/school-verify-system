package com.sibiya.c.service;

import com.sibiya.c.model.entities.Role;
import com.sibiya.c.model.entities.User;
import com.sibiya.c.model.entities.UserRole;
import com.sibiya.c.repository.entities.UserRoleRepository;
import java.util.Date;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

@Service
public class UserRoleService {
  private final UserRoleRepository repository;

  @Autowired
  public UserRoleService(UserRoleRepository repository) {
    this.repository = repository;
  }

  public void saveUserRole(UserRole userRole) {
    if (userRole.getId() == null) {
      userRole.setCreateDate(new Date());
    } else {
      userRole.setLastUpdateDate(new Date());
    }
    repository.save(userRole);
  }

  public void deleteUserRole(UserRole userRole) {
    repository.delete(userRole);
  }

  public List<UserRole> findAllUserRole() {
    return repository.findAll();
  }

  public List<UserRole> findByUser(User user) {
    return repository.findByUser(user);
  }

  public List<UserRole> findByRole(Role role) {
    return repository.findAssignableByRole(role);
  }

  public Page<UserRole> findAllUserRole(Pageable p) {
    return repository.findAll(p);
  }

  public List<UserRole> findAllUserRole(Sort s) {
    return repository.findAll(s);
  }

  public void saveAll(List<UserRole> userRoleList) {
    repository.saveAll(userRoleList);
  }

  public void deleteAll(List<UserRole> arg0) {
    repository.deleteAll(arg0);
  }
}
