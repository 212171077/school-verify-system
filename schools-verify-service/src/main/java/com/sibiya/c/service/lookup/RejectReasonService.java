package com.sibiya.c.service.lookup;

import com.sibiya.c.model.lookups.RejectReason;
import com.sibiya.c.repository.lookups.RejectReasonRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import lombok.AllArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

@AllArgsConstructor
@Service
public class RejectReasonService {

  private RejectReasonRepository repository;

  @Cacheable("reject_reason")
  public List<RejectReason> findAllRejectReason() {
    return repository.findByDeleted(false);
  }

  @Cacheable("reject_reason")
  public RejectReason findById(Long parseLong) {
    return repository.findByIdAndDeleted(parseLong, false);
  }

  public List<RejectReason> findByDescriptionStartingWith(String description) {
    List<RejectReason> list = findAllRejectReason();
    if (!list.isEmpty()) {
      return list.stream()
          .filter(rejectReason -> rejectReason.getDescription().startsWith(description))
          .collect(Collectors.toList());
    } else {
      return new ArrayList<>();
    }
  }
}
