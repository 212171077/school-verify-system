package com.sibiya.c.controllers;

import com.sibiya.c.model.dto.*;
import com.sibiya.c.payload.common.MessageResponse;
import com.sibiya.c.service.*;
import java.util.List;
import java.util.Map;
import com.fasterxml.jackson.databind.JsonNode;
import com.sibiya.c.security.services.impl.UserDetailsImpl;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import javax.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.access.method.P;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@AllArgsConstructor
@RequestMapping("/api/schools-verify")
public class SchoolsVerifyController {
  private final SchoolVerifyService schoolVerifyService;
  private final InstitutionService institutionService;
  private final LookupService lookupService;
  private final TaskService taskService;
  private final InvestigationService investigationService;

  @GetMapping("/find_accredited_institutions")
  public ResponseEntity<Object> findAllInstitutions() {
    return schoolVerifyService.findAccreditedInstitutions();
  }

  @GetMapping("/find_all_institutions")
  @PreAuthorize("hasAnyRole('ADMIN','INV','SPVS')")
  public ResponseEntity<Object> findAllInstitutionRecords() {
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
  @PreAuthorize("hasRole('ADMIN') or (hasRole('USER') and @lookupService.isSafeDropdown(#request.description))")
  public List<DropDown> getDropDownOption(@P("request") DropDownOptionsRequest request) {
    return lookupService.getDropDownByEntityName(
        request.getDescription(), request.getSelectedValue());
  }

  @PostMapping("/report_incident")
  public ResponseEntity<MessageResponse> reportIncident(
      @Valid @RequestBody ReportIncidentRequest request) {
    return schoolVerifyService.reportIncident(request);
  }

  @PostMapping("/register_school")
  @PreAuthorize("hasAnyRole('ADMIN','INV','SPVS','USER') and @accountAccess.isSelf(#request.creatorUserID)")
  public ResponseEntity<MessageResponse> registerSchool(
      @P("request") @Valid @RequestBody RegisterInstitutionRequest request) {
    return schoolVerifyService.registerSchool(request);
  }

  @PreAuthorize("hasAnyRole('ADMIN','USER') and @accountAccess.isSelfOrAdmin(#id)")
  @GetMapping("/find_tasks_by_user_id/{userId}")
  public List<TaskResponse> findTasksByUserID(@P("id") @PathVariable("userId") Long id) {
    return taskService.findUserTasks(id);
  }

  @PreAuthorize("hasRole('ADMIN') or hasRole('INV') or hasRole('SPVS')")
  @GetMapping("/find_institution_by_uuid/{uuid}")
  public InstitutionDetails findInstitutionByID(@PathVariable("uuid") String uuid) {
    return schoolVerifyService.findInstitutionDetailsByUUId(uuid);
  }

  @PreAuthorize("hasAnyRole('ADMIN','USER') and @accountAccess.isSelfOrAdmin(#id)")
  @GetMapping("/find_pending_institution/{userId}")
  public ResponseEntity<Object> findPendingInstitution(@P("id") @PathVariable("userId") Long id) {
    return schoolVerifyService.findPendingInstitutions(String.valueOf(id));
  }

  @GetMapping("/get_lookup_data/{entityName}")
  @PreAuthorize("hasRole('ADMIN') or (hasRole('SPVS') and #entityName == 'RejectReason')")
  public List<LookupDataResponse> getDropDownOption(@P("entityName") @PathVariable("entityName") String entityName) {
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

  @PreAuthorize("hasAnyRole('ADMIN','SPVS') and @accountAccess.isSelf(#request.userId)")
  @PostMapping("/approve_institution")
  public ResponseEntity<?> approveInstitution(
      @P("request") @Valid @RequestBody ApproveInstitutionRequest request) {
    return schoolVerifyService.approveInstitution(request);
  }

  @PreAuthorize("hasAnyRole('ADMIN','SPVS') and @accountAccess.isSelf(#request.userId)")
  @PostMapping("/reject_institution")
  public ResponseEntity<?> rejectInstitution(@P("request") @Valid @RequestBody RejectInstitutionRequest request) {
    return schoolVerifyService.rejectInstitution(request);
  }

  @PreAuthorize("hasRole('ADMIN') or hasRole('INV') or hasRole('SPVS')")
  @GetMapping("/find_all_reported_institution")
  public List<ReportedInstitutionDetails> findAllReportedInstitution() {
    return schoolVerifyService.findAllReportedInstitutionDetails();
  }

  @PreAuthorize("hasAnyRole('ADMIN','INV') and @accountAccess.isSelfOrAdmin(#id)")
  @GetMapping("/find_open_reported_institution/{userId}")
  public List<ReportedInstitutionDetails> findOpenReportedInstitution(
      @P("id") @PathVariable("userId") Long id) {
    return schoolVerifyService.findByInvestigatorOpenInstitution(id);
  }

  @PreAuthorize("hasRole('INV')")
  @PostMapping("/save_investigation")
  public ResponseEntity<?> saveInvestigation(@Valid @RequestBody InvestigationRequest request) {
    return investigationService.saveInvestigation(request);
  }

  @PreAuthorize("hasAnyRole('ADMIN','INV') and @accountAccess.isSelfOrAdmin(#id)")
  @GetMapping("/find_my_open_incidents/{userId}")
  public List<ReportedIncidentsResponse> findMyOpenReportedIncidents(
      @P("id") @PathVariable("userId") Long id) {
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

  @GetMapping("/school_editor/{id}")
  @PreAuthorize("hasRole('ADMIN')")
  public Map<String, Object> getSchoolEditor(@PathVariable("id") Long id) {
    return institutionService.getSchoolEditor(id);
  }

  @PatchMapping("/school_editor/{id}")
  @PreAuthorize("hasRole('ADMIN')")
  public ResponseEntity<MessageResponse> editSchool(@PathVariable("id") Long id,
      @RequestBody Map<String, JsonNode> changes, @AuthenticationPrincipal UserDetailsImpl actor) {
    institutionService.editSchool(id, changes, actor.getId());
    return ResponseEntity.ok(MessageResponse.builder().success(true).message("School update submitted for approval").build());
  }

  @DeleteMapping("/delete_institution_by_id/{id}")
  @PreAuthorize("hasRole('ADMIN')")
  public ResponseEntity<?> deleteInstitutionById(@PathVariable("id") Long id) {
    return schoolVerifyService.deleteInstitutionById(id);
  }

  @GetMapping("/get_dashboard_statistics")
  @PreAuthorize("hasAnyRole('ADMIN','INV','SPVS','USER')")
  public DashboardStatisticsResponse getDashboardStatistics() {
    return schoolVerifyService.getDashboardStatistics();
  }
}
