package com.sibiya.c.repository.entities;

import com.sibiya.c.model.entities.User;
import java.util.List;
import javax.validation.constraints.NotNull;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
  Boolean existsByEmail(String email);

  List<User> findByDeleted(boolean deleted);

  User findByEmailAndDeleted(String email, boolean deleted);

  User findByIdAndDeleted(@NotNull Long id, boolean b);
}
