package com.sibiya.c.service;

import com.sibiya.c.model.dto.MessageResponse;
import com.sibiya.c.model.dto.RejectReasonResponse;
import com.sibiya.c.model.entities.Institution;
import com.sibiya.c.model.entities.InstitutionRejectReason;
import com.sibiya.c.model.lookups.RejectReason;
import com.sibiya.c.repository.entities.InstitutionRejectReasonRepository;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;
import lombok.AllArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

@AllArgsConstructor
@Service
public class InstitutionRejectReasonService {
  private static final Logger LOGGER =
      LoggerFactory.getLogger(InstitutionRejectReasonService.class);

  InstitutionRejectReasonRepository repository;
  private InstitutionService institutionService;

  @CacheEvict(value = "institution_reject_reasons", allEntries = true)
  public void saveInstitutionRejectReason(InstitutionRejectReason institutionRejectReason) {
    if (institutionRejectReason.getId() == null) {
      institutionRejectReason.setCreateDate(new Date());
    }
    repository.save(institutionRejectReason);
  }

  @CacheEvict(value = "institution_reject_reasons", allEntries = true)
  public void deleteInstitutionRejectReason(InstitutionRejectReason institutionRejectReason) {
    repository.delete(institutionRejectReason);
  }

  @CacheEvict(value = "institution_reject_reasons", allEntries = true)
  public void deleteInstitutionRejectReasonByID(Integer arg0) {
    repository.deleteById(arg0);
  }

  @Cacheable("institution_reject_reasons")
  public List<InstitutionRejectReason> findAllInstitutionRejectReason() {
    return repository.findAll();
  }

  public InstitutionRejectReason findById(Long parseLong) {
    return repository.findById(parseLong);
  }

  public List<InstitutionRejectReason> findByInstitution(Institution institution) {
    return repository.findByInstitution(institution);
  }

  public long countByRejectReason(RejectReason rejectReason) {
    return repository.countByRejectReason(rejectReason);
  }

  public ResponseEntity<?> findByInstitutionId(Long id) {
    List<RejectReasonResponse> list = new ArrayList<>();
    Institution institution = institutionService.findById(id);

    if (institution == null) {
      LOGGER.error("Invalid institution ID :{} ", id);
      return ResponseEntity.badRequest()
          .body(new MessageResponse(false, "Invalid institution ID", null));
    }

    List<InstitutionRejectReason> rejectReasonList = findByInstitution(institution);

    if (rejectReasonList != null && !rejectReasonList.isEmpty()) {
      list =
          rejectReasonList.stream()
              .map(
                  rj ->
                      RejectReasonResponse.builder()
                          .description(rj.getRejectReason().getDescription())
                          .build())
              .collect(Collectors.toList());
    }
    return ResponseEntity.ok().body(list);
  }
}
