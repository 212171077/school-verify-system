package com.sibiya.c.service;

import com.sibiya.c.model.dto.IncidentInvestigationRequest;
import com.sibiya.c.model.dto.InvestigationRequest;
import com.sibiya.c.model.dto.MessageResponse;
import com.sibiya.c.model.entities.Investigation;
import com.sibiya.c.model.entities.ReportedIncidents;
import com.sibiya.c.model.entities.ReportedInstitutions;
import com.sibiya.c.model.enums.ReportedInstitutionsStatus;
import com.sibiya.c.repository.entities.InvestigationRepository;
import java.util.Date;
import java.util.List;
import lombok.AllArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

@AllArgsConstructor
@Service
public class InvestigationService {

  private static final Logger LOGGER = LoggerFactory.getLogger(InvestigationService.class);
  public ReportedInstitutionsService reportedInstitutionsService;
  public ReportedIncidentsService reportedIncidentsService;
  InvestigationRepository repository;

  @CacheEvict(value = "investigations", allEntries = true)
  public void saveInvestigation(Investigation investigation) {
    if (investigation.getId() == null) {
      investigation.setCreateDate(new Date());
    } else {
      investigation.setLastUpdateDate(new Date());
    }
    repository.save(investigation);
  }

  @CacheEvict(value = "investigations", allEntries = true)
  public void deleteInvestigation(Investigation investigation) {
    investigation.setDeleted(true);
    repository.save(investigation);
  }

  @Cacheable("investigations")
  public List<Investigation> findAllInvestigations() {
    return repository.findAll();
  }

  public Investigation findById(Long parseLong) {
    return repository.findByIdAndDeleted(parseLong, false);
  }

  @CacheEvict(value = "institutions", allEntries = true)
  public ResponseEntity<?> saveInvestigation(InvestigationRequest request) {
    ReportedInstitutions reportedInstitutions =
        reportedInstitutionsService.findById(request.getReportedInstitutionId());
    if (reportedInstitutions == null) {
      LOGGER.error("Invalid Reported Institution ID :{} ", request.getReportedInstitutionId());
      return ResponseEntity.badRequest()
          .body(new MessageResponse(false, "Invalid Reported Institution ID", null));
    }
    reportedInstitutions.setStatus(ReportedInstitutionsStatus.fromString(request.getStatus()));
    reportedInstitutionsService.saveReportedInstitutions(reportedInstitutions);

    Investigation investigation = new Investigation();
    investigation.setReportedInstitution(reportedInstitutions);
    investigation.setDescription(request.getFeedbackDetails());
    investigation.setDeleted(false);
    saveInvestigation(investigation);

    return ResponseEntity.ok()
        .body(new MessageResponse(true, "Investigation feedback saved", null));
  }

  @CacheEvict(value = "reported_incidents", allEntries = true)
  public ResponseEntity<?> saveInvestigation(IncidentInvestigationRequest request) {
    ReportedIncidents reportedIncidents =
        reportedIncidentsService.findById(request.getIncidentId());
    if (reportedIncidents == null) {
      LOGGER.error("Invalid Incident ID :{} ", request.getIncidentId());
      return ResponseEntity.badRequest()
          .body(new MessageResponse(false, "Invalid Incident ID", null));
    }
    reportedIncidents.setStatus(ReportedInstitutionsStatus.fromString(request.getStatus()));
    reportedIncidentsService.saveReportedIncidents(reportedIncidents);

    Investigation investigation = new Investigation();
    investigation.setReportedIncident(reportedIncidents);
    investigation.setDescription(request.getFeedbackDetails());
    investigation.setDeleted(false);
    saveInvestigation(investigation);

    return ResponseEntity.ok()
        .body(new MessageResponse(true, "Investigation feedback saved", null));
  }
}
