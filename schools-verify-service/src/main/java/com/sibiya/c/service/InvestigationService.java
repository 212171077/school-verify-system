package com.sibiya.c.service;

import com.sibiya.c.model.dto.IncidentInvestigationRequest;
import com.sibiya.c.model.dto.InvestigationRequest;
import com.sibiya.c.model.dto.MessageResponse;
import com.sibiya.c.model.entities.Investigation;
import com.sibiya.c.model.entities.ReportedIncidents;
import com.sibiya.c.model.entities.ReportedInstitutions;
import com.sibiya.c.model.enums.ReportedInstitutionsStatus;
import com.sibiya.c.security.AccountAccess;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import lombok.AllArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

/**
 * Orchestrates investigation workflows (reported institutions and incidents).
 *
 * <p>All Investigation entity persistence is delegated to {@link InvestigationPersistenceService}.
 * This separation eliminates the Spring AOP self-invocation problem: previously this class called
 * {@code this.saveInvestigation(Investigation)} directly, which bypassed the Spring proxy and
 * silently prevented {@code @CacheEvict} from firing. Now every cache-managed operation goes
 * through an external bean reference, which the proxy intercepts correctly.
 */
@Service
@AllArgsConstructor
public class InvestigationService {

  private static final Logger LOGGER = LoggerFactory.getLogger(InvestigationService.class);

  private final ReportedInstitutionsService reportedInstitutionsService;
  private final ReportedIncidentsService reportedIncidentsService;
  private final AccountAccess accountAccess;
  // Owns Investigation CRUD + cache management — called as an external bean so AOP fires.
  private final InvestigationPersistenceService investigationPersistenceService;

  // -------------------------------------------------------------------------
  // Delegating wrappers kept for any existing callers outside this class
  // -------------------------------------------------------------------------

  public void saveInvestigation(Investigation investigation) {
    investigationPersistenceService.save(investigation);
  }

  public void deleteInvestigation(Investigation investigation) {
    investigationPersistenceService.delete(investigation);
  }

  public List<Investigation> findAllInvestigations() {
    return investigationPersistenceService.findAll();
  }

  public Investigation findById(Long id) {
    return investigationPersistenceService.findById(id);
  }

  // -------------------------------------------------------------------------
  // Orchestration methods
  // -------------------------------------------------------------------------

  @Transactional
  @CacheEvict(value = "institutions", allEntries = true)
  public ResponseEntity<?> saveInvestigation(InvestigationRequest request) {
    ReportedInstitutions reportedInstitutions =
        reportedInstitutionsService.findById(request.getReportedInstitutionId());
    if (reportedInstitutions == null || Boolean.TRUE.equals(reportedInstitutions.getDeleted())) {
      LOGGER.error("Invalid Reported Institution ID: {}", request.getReportedInstitutionId());
      return ResponseEntity.badRequest()
          .body(new MessageResponse(false, "Invalid Reported Institution ID", null));
    }

    if (reportedInstitutions.getInvestigator() == null
        || !accountAccess.isSelf(reportedInstitutions.getInvestigator().getId())) {
      return ResponseEntity.status(HttpStatus.FORBIDDEN)
          .body(new MessageResponse(false, "Report is assigned to another investigator", null));
    }
    ReportedInstitutionsStatus status = ReportedInstitutionsStatus.fromString(request.getStatus());
    if (status == null || request.getFeedbackDetails().trim().isEmpty()) {
      return ResponseEntity.badRequest().body(new MessageResponse(false, "Invalid status or feedback", null));
    }
    reportedInstitutions.setStatus(status);
    reportedInstitutionsService.saveReportedInstitutions(reportedInstitutions);

    Investigation investigation = new Investigation();
    investigation.setReportedInstitution(reportedInstitutions);
    investigation.setDescription(request.getFeedbackDetails());
    investigation.setDeleted(false);
    // External bean call → Spring proxy intercepts → @CacheEvict("investigations") fires.
    investigationPersistenceService.save(investigation);

    return ResponseEntity.ok()
        .body(new MessageResponse(true, "Investigation feedback saved", null));
  }

  @Transactional
  @CacheEvict(value = "reported_incidents", allEntries = true)
  public ResponseEntity<?> saveInvestigation(IncidentInvestigationRequest request) {
    ReportedIncidents reportedIncidents =
        reportedIncidentsService.findById(request.getIncidentId());
    if (reportedIncidents == null) {
      LOGGER.error("Invalid Incident ID: {}", request.getIncidentId());
      return ResponseEntity.badRequest()
          .body(new MessageResponse(false, "Invalid Incident ID", null));
    }

    if (reportedIncidents.getInvestigator() == null
        || !accountAccess.isSelf(reportedIncidents.getInvestigator().getId())) {
      return ResponseEntity.status(HttpStatus.FORBIDDEN)
          .body(new MessageResponse(false, "Incident is assigned to another investigator", null));
    }
    ReportedInstitutionsStatus status = ReportedInstitutionsStatus.fromString(request.getStatus());
    if (status == null || request.getFeedbackDetails().trim().isEmpty()) {
      return ResponseEntity.badRequest().body(new MessageResponse(false, "Invalid status or feedback", null));
    }
    reportedIncidents.setStatus(status);
    reportedIncidentsService.saveReportedIncidents(reportedIncidents);

    Investigation investigation = new Investigation();
    investigation.setReportedIncident(reportedIncidents);
    investigation.setDescription(request.getFeedbackDetails());
    investigation.setDeleted(false);
    // External bean call → Spring proxy intercepts → @CacheEvict("investigations") fires.
    investigationPersistenceService.save(investigation);

    return ResponseEntity.ok()
        .body(new MessageResponse(true, "Investigation feedback saved", null));
  }
}
