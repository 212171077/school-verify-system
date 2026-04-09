package com.sibiya.c.repository.lookups;

import com.sibiya.c.model.entities.Role;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RoleRepository extends JpaRepository<Role, Integer> {

  Role findById(Long parseLong);

  List<Role> findByDescriptionStartingWith(String description);

  Role findByCode(String code);
}
