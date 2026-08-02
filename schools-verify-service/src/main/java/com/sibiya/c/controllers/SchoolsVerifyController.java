package com.sibiya.c.controllers;

import com.sibiya.c.model.dto.*;
import com.sibiya.c.payload.common.MessageResponse;
import com.sibiya.c.service.*;
import java.util.List;
import javax.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@AllArgsConstructor
@RequestMapping("/api/schools-verify")
public class SchoolsVerifyController {
  private final SchoolVerifyService schoolVerifyService;
  private final LookupService lookupService;
  private final TaskService taskService;
  private final InvestigationService investigationService;

  @GetMapping("/find_accredited_institutions")
  public ResponseEntity<Object> findAllInstitutions() {
    return schoolVerifyService.findAllInstitutions();
  }

  @PostMapping("/contact_us")
  public ResponseEntity<MessageResponse> contactUs(@Valid @RequestBody ContactUsRequest request) {
    return schoolVerifyService.sendContactUsMessage(request);
  }

  @PostMapping("/report_bogus_institution")
  public ResponseEntity<MessageResponse> reportBogusInstitution(
      @Valid @RequestBody ReportInstitutionRequest request) {
    return schoolVerifyService.reportBogusInst(request);
  }

  @PostMapping("/save_statistic")
  public ResponseEntity<Object> saveStatistic(@Valid @RequestBody StatisticRequest request) {
    return schoolVerifyService.saveStatistic(request);
  }

  @GetMapping("/find_reported_institution/{refNumber}")
  public ReportedInstitution findReportedInstitution(@PathVariable("refNumber") String refNumber) {
    return schoolVerifyService.findReportedInst(refNumber);
  }

  @GetMapping("/get_welcome_data")
  public WelcomeDataResponse getWelcomeData() {
    return schoolVerifyService.getWelcomeData();
  }

  @GetMapping("/get_drop_down_options")
  @PreAuthorize("hasRole('ADMIN')")
  public List<DropDown> getDropDownOption(DropDownOptionsRequest request) {
    return lookupService.getDropDownByEntityName(
        request.getDescription(), request.getSelectedValue());
  }

  @PostMapping("/report_incident")
  public ResponseEntity<MessageResponse> reportIncident(
      @Valid @RequestBody ReportIncidentRequest request) {
    return schoolVerifyService.reportIncident(request);
  }

  @PostMapping("/register_school")
  @PreAuthorize("hasRole('ADMIN') or hasRole('INV') or hasRole('SPVS') or hasRole('USER')")
  public ResponseEntity<MessageResponse> registerSchool(
      @Valid @RequestBody RegisterInstitutionRequest request) {
    return schoolVerifyService.registerSchool(request);
  }

  @PreAuthorize("hasRole('USER')")
  @GetMapping("/find_tasks_by_user_id/{userId}")
  public List<TaskResponse> findTasksByUserID(@PathVariable("userId") Long id) {
    return taskService.findUserTasks(id);
  }

  @PreAuthorize("hasRole('ADMIN') or hasRole('INV') or hasRole('SPVS')")
  @GetMapping("/find_institution_by_uuid/{uuid}")
  public InstitutionDetails findInstitutionByID(@PathVariable("uuid") String uuid) {
    return schoolVerifyService.findInstitutionDetailsByUUId(uuid);
  }

  @PreAuthorize("hasRole('ADMIN') or hasRole('INV') or hasRole('SPVS')")
  @GetMapping("/find_pending_institution/{userId}")
  public ResponseEntity<Object> findPendingInstitution(@PathVariable("userId") String userId) {
    return schoolVerifyService.findPendingInstitutions(userId);
  }

  @GetMapping("/get_lookup_data/{entityName}")
  @PreAuthorize("hasRole('ADMIN')")
  public List<LookupDataResponse> getDropDownOption(@PathVariable("entityName") String entityName) {
    return lookupService.getLookupData(entityName);
  }

  @DeleteMapping("/delete_lookup_data/{entityName}/{id}")
  @PreAuthorize("hasRole('ADMIN')")
  public ResponseEntity<?> deleteLookupData(
      @PathVariable("entityName") String entityName, @PathVariable("id") Long id) {
    return lookupService.deleteLookupData(entityName, id);
  }

  @PostMapping("/save_lookup_data")
  @PreAuthorize("hasRole('ADMIN')")
  public ResponseEntity<?> saveLookupData(@Valid @RequestBody SaveLookupDataRequest request) {
    return lookupService.saveLookupData(request);
  }

  @PreAuthorize("hasRole('ADMIN') or hasRole('SPVS')")
  @PostMapping("/approve_institution")
  public ResponseEntity<?> approveInstitution(
      @Valid @RequestBody ApproveInstitutionRequest request) {
    return schoolVerifyService.approveInstitution(request);
  }

  @PreAuthorize("hasRole('ADMIN') or hasRole('SPVS')")
  @PostMapping("/reject_institution")
  public ResponseEntity<?> rejectInstitution(@Valid @RequestBody RejectInstitutionRequest request) {
    return schoolVerifyService.rejectInstitution(request);
  }

  @PreAuthorize("hasRole('ADMIN') or hasRole('INV') or hasRole('SPVS')")
  @GetMapping("/find_all_reported_institution")
  public List<ReportedInstitutionDetails> findAllReportedInstitution() {
    return schoolVerifyService.findAllReportedInstitutionDetails();
  }

  @PreAuthorize("hasRole('ADMIN') or hasRole('SPVS') or hasRole('INV')")
  @GetMapping("/find_open_reported_institution/{userId}")
  public List<ReportedInstitutionDetails> findOpenReportedInstitution(
      @PathVariable("userId") Long id) {
    return schoolVerifyService.findByInvestigatorOpenInstitution(id);
  }

  @PreAuthorize("hasRole('INV')")
  @PostMapping("/save_investigation")
  public ResponseEntity<?> saveInvestigation(@Valid @RequestBody InvestigationRequest request) {
    return investigationService.saveInvestigation(request);
  }

  @PreAuthorize("hasRole('ADMIN') or hasRole('INV') or hasRole('SPVS') or hasRole('USER')")
  @GetMapping("/find_my_open_incidents/{userId}")
  public List<ReportedIncidentsResponse> findMyOpenReportedIncidents(
      @PathVariable("userId") Long id) {
    return schoolVerifyService.findMyOpenReportedIncidents(id);
  }

  @PreAuthorize("hasRole('ADMIN') or hasRole('INV')")
  @GetMapping("/find_all_incidents")
  public List<ReportedIncidentsResponse> findAllIncidents() {
    return schoolVerifyService.findAllIncidents();
  }

  @PreAuthorize("hasRole('INV')")
  @PostMapping("/save_incident_investigation")
  public ResponseEntity<?> saveInvestigation(
      @Valid @RequestBody IncidentInvestigationRequest request) {
    return investigationService.saveInvestigation(request);
  }

  @DeleteMapping("/delete_institution_by_id/{id}")
  @PreAuthorize("hasRole('ADMIN')")
  public ResponseEntity<?> deleteInstitutionById(@PathVariable("id") Long id) {
    return schoolVerifyService.deleteInstitutionById(id);
  }

  @GetMapping("/get_dashboard_statistics")
  @PreAuthorize("hasRole('ADMIN') or hasRole('INV') or hasRole('SPVS')")
  public DashboardStatisticsResponse getDashboardStatistics() {
    return schoolVerifyService.getDashboardStatistics();
  }
}
