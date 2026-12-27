package com.sibiya.c.repository.entities;

import com.sibiya.c.model.entities.Role;
import com.sibiya.c.model.entities.User;
import com.sibiya.c.model.entities.UserRole;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRoleRepository extends JpaRepository<UserRole, Integer> {

  List<UserRole> findByUser(User user);

  List<UserRole> findByRole(Role role);

  // Assignment candidates must be able to authenticate. Soft-deleted users retain
  // their role rows for history and must never receive newly created work.
  @Query("SELECT ur FROM UserRole ur JOIN FETCH ur.user u WHERE ur.role = :role "
      + "AND u.deleted = false AND (u.enabled IS NULL OR u.enabled = true) "
      + "AND (u.status IS NULL OR u.status <> com.sibiya.c.model.enums.UsersStatusEnum.IN_ACTIVE)")
  List<UserRole> findAssignableByRole(@Param("role") Role role);
}
