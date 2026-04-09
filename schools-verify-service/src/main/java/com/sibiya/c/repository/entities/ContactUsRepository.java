package com.sibiya.c.repository.entities;

import com.sibiya.c.model.entities.ContactUs;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ContactUsRepository extends JpaRepository<ContactUs, Integer> {
  ContactUs findById(Long parseLong);
}
