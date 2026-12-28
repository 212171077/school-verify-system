package com.sibiya.c.service;

import static org.apache.commons.lang3.StringUtils.EMPTY;

import com.sibiya.c.constants.AppConstants;
import com.sibiya.c.exeption.ShoolsVerifyException;
import com.sibiya.c.model.dto.*;
import com.sibiya.c.model.entities.*;
import com.sibiya.c.model.enums.ApprovalStatusEnum;
import com.sibiya.c.model.enums.InstStatusEnum;
import com.sibiya.c.model.enums.ReportedInstitutionsStatus;
import com.sibiya.c.model.enums.SectionEnum;
import com.sibiya.c.model.enums.NoFeeSchoolEnum;
import com.sibiya.c.model.enums.UrbanRuralEnum;
import com.sibiya.c.model.lookups.*;
import com.sibiya.c.service.lookup.RejectReasonService;
import com.sibiya.c.security.AccountAccess;
import com.sibiya.c.utils.CommonUtil;
import java.text.SimpleDateFormat;
import java.util.*;
import java.util.stream.Collectors;
import javax.validation.Valid;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronizationAdapter;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@AllArgsConstructor
public class SchoolVerifyService {
  private final InstitutionService institutionService;
  private final ReportedInstitutionsService reportedInstitutionsService;
  private final AsyncService asyncService;
  private AppConfigService appConfigService;
  private UserService userService;
  private RejectReasonService rejectReasonService;
  private InstitutionRejectReasonService institutionRejectReasonService;
  private TaskService taskService;
  private ReportedIncidentsService reportedIncidentsService;
  private final AccountAccess accountAccess;

  public static String convertDateToString(Date date) {
    if (date == null) {
      return EMPTY;
    }
    SimpleDateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd", Locale.ENGLISH);
    return dateFormat.format(date);
  }

  public ResponseEntity<Object> saveStatistic(StatisticRequest statistic) {
    asyncService.saveStatistic(statistic);
    return ResponseEntity.ok(
        com.sibiya.c.payload.common.MessageResponse.builder()
            .success(true)
            .message("Stats submitted")
            .build());
  }

  public ResponseEntity<com.sibiya.c.payload.common.MessageResponse> reportBogusInst(
      ReportInstitutionRequest request) {
    log.info(
        "Report Institution Request. Institution Name: {}, Institution Known As: {}, Institution Address line 1: {}"
            + ", Institution Address line 2: {}, Institution Address line 3: {}, Institution Address line 4: {}, Postal Code: {},TownCIty ID: {},, Additional Info: {}",
        request.getInstName(),
        request.getInstKnownAs(),
        request.getInstAddressLine1(),
        request.getInstAddressLine2(),
        request.getInstAddressLine3(),
        request.getInstSuburb(),
        request.getInstPostalCode(),
        request.getCityName(),
        request.getAdditionalInfo());

    asyncService.reportBogusInstitution(request);

    return ResponseEntity.ok(
        com.sibiya.c.payload.common.MessageResponse.builder()
            .success(true)
            .message("Bogus institution reported")
            .build());
  }

  public InstitutionDetails findInstitutionDetailsByUUId(String uuid) {
    Institution institution = institutionService.findByUuid(uuid);
    if (institution == null) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "School not found");
    }
    Set<Long> legacyVerified = legacyVerifiedIds(Collections.singletonList(institution));
    if (!isAccredited(institution, legacyVerified) && !accountAccess.isAdmin()
        && (institution.getSupervisor() == null
            || !accountAccess.isSelf(institution.getSupervisor().getId()))
        && (institution.getCreatorUser() == null
            || !accountAccess.isSelf(institution.getCreatorUser().getId()))) {
      throw new ResponseStatusException(HttpStatus.FORBIDDEN, "School is assigned to another user");
    }
    InstitutionDetails details = buildInstitutionDetails(institution);
    if (institution.getApprovalStatus() == null && legacyVerified.contains(institution.getId())) {
      details.setApprovalStatus("LEGACY_VERIFIED");
    }
    return details;
  }

  public ResponseEntity<com.sibiya.c.payload.common.MessageResponse> sendContactUsMessage(
      ContactUsRequest request) {
    log.info(
        "Contact Us Request. FullName: {}, Message: {}",
        request.getFullName(),
        request.getMessage());
    asyncService.contactUs(request);
    return ResponseEntity.ok(
        com.sibiya.c.payload.common.MessageResponse.builder()
            .success(true)
            .message("Contact us submitted")
            .build());
  }

  private Set<Long> legacyVerifiedIds(List<Institution> institutions) {
    // Avoid querying the legacy source for installations with complete statuses.
    return institutions.stream().anyMatch(i -> i.getApprovalStatus() == null)
        ? institutionService.findLegacyVerifiedIds() : Collections.emptySet();
  }

  private boolean isAccredited(Institution institution, Set<Long> legacyVerified) {
    ApprovalStatusEnum status = institution.getApprovalStatus();
    return status == ApprovalStatusEnum.APPROVED || status == ApprovalStatusEnum.PROVISIONAL_APPROVED
        || status == ApprovalStatusEnum.ACTIVE || status == ApprovalStatusEnum.IN_ACTIVE
        || (status == null && legacyVerified.contains(institution.getId()));
  }

  public ResponseEntity<Object> findAccreditedInstitutions() {
    List<Institution> all = institutionService.findAllInstitutions();
    Set<Long> legacyVerified = legacyVerifiedIds(all);
    List<Institution> accredited = all.stream()
        .filter(institution -> isAccredited(institution, legacyVerified)).collect(Collectors.toList());
    return ResponseEntity.ok(buildInstitutionList(accredited, legacyVerified));
  }

  public ResponseEntity<Object> findAllInstitutions() {
    return ResponseEntity.ok(buildInstitutionList(institutionService.findAllInstitutions()));
  }

  public ResponseEntity<Object> findPendingInstitutions(String userId) {
    List<Institution> allInstitution = institutionService.findAllInstitutions();
    if (allInstitution != null && !allInstitution.isEmpty()) {
      allInstitution =
          allInstitution.stream()
              .filter(
                  institution ->
                      institution.getApprovalStatus() == ApprovalStatusEnum.REGISTRATION_IN_PROGRESS
                          && institution.getCreatorUser() != null
                          && institution.getCreatorUser().getId().equals(Long.parseLong(userId)))
              .collect(Collectors.toList());
      List<InstitutionDetails> institutionList = buildInstitutionList(allInstitution);
      return ResponseEntity.ok(institutionList);
    } else {
      return ResponseEntity.ok(
          MessageResponse.builder().success(false).message("No institutions available").build());
    }
  }

  private List<InstitutionDetails> buildInstitutionList(List<Institution> allInstitution) {
    return buildInstitutionList(allInstitution, legacyVerifiedIds(allInstitution));
  }

  private List<InstitutionDetails> buildInstitutionList(List<Institution> allInstitution, Set<Long> legacyVerified) {
    List<InstitutionDetails> institutionList = new ArrayList<>();
    allInstitution.forEach(
        institution -> {
          try {
            InstitutionDetails inst = buildInstitutionDetails(institution);
            if (institution.getApprovalStatus() == null && legacyVerified.contains(institution.getId())) {
              inst.setApprovalStatus("LEGACY_VERIFIED");
            }
            institutionList.add(inst);
          } catch (Exception e) {
            log.error("Failed to build Institution, ID: {}", institution.getId(), e);
          }
        });

    return institutionList;
  }

  private InstitutionDetails buildInstitutionDetails(Institution institution) {
    InstitutionDetails inst = new InstitutionDetails();
    inst.setId(institution.getId());
    inst.setApprovalStatus(institution.getApprovalStatus() == null ? null : institution.getApprovalStatus().name());
    if (institution.getApprovalStatus() == ApprovalStatusEnum.PENDING_APPROVAL && institution.getLastUpdateDate() != null) {
      inst.setReviewVersion(institution.getLastUpdateDate().getTime());
    }
    inst.setName(CommonUtil.convertToTitleCase(institution.getOfficialInstitutionName()));
    inst.setDataYear(Optional.ofNullable(institution.getDataYear()).orElse(EMPTY));
    inst.setNatEmis(Optional.ofNullable(institution.getNatEmis()).orElse(EMPTY));
    inst.setInstStatus(institution.getInstStatusEnum() == null ? EMPTY :
        CommonUtil.convertToTitleCase(institution.getInstStatusEnum().getDisplayName()));
    inst.setStatusDescription(institution.getInstStatusEnum() == null ? EMPTY : institution.getInstStatusEnum().getStatusDescription());
    inst.setImage(
        institution.getImage() == null || institution.getImage().isEmpty()
            ? "assets/images/institution.png"
            : institution.getImage());
    inst.setProvince(
        CommonUtil.mapNullable(institution.getProvinceLookup(), Province::getDescription));
    inst.setLearnersAndEducators(
        institution.getLearnersAndEducators() == null
            ? "0"
            : institution.getLearnersAndEducators().getLearners()
                + " Learners and "
                + institution.getLearnersAndEducators().getEducators()
                + " Educators");
    inst.setLearners(
        institution.getLearnersAndEducators() == null
            ? "0"
            : String.valueOf(institution.getLearnersAndEducators().getLearners()));
    inst.setEducators(
        institution.getLearnersAndEducators() == null
            ? "0"
            : String.valueOf(institution.getLearnersAndEducators().getEducators()));
    inst.setSector(
        CommonUtil.convertToTitleCase(
            CommonUtil.mapNullable(institution.getSectorLookup(), Sector::getDescription)));
    inst.setTypeDoE(
        CommonUtil.convertToTitleCase(
            CommonUtil.mapNullable(institution.getTypeDoELookup(), TypeDoE::getDescription)));
    inst.setPhasePED(
        CommonUtil.convertToTitleCase(
            CommonUtil.mapNullable(institution.getPhasePEDLookup(), PhasePED::getDescription)));
    inst.setSpecialisation(
        CommonUtil.convertToTitleCase(
            CommonUtil.mapNullable(
                institution.getSpecialisationLookup(), Specialisation::getDescription)));
    inst.setOwnerLand(
        CommonUtil.convertToTitleCase(
            CommonUtil.mapNullable(institution.getOwnerLandLookup(), OwnerLand::getDescription)));
    inst.setOwnerBuilding(
        CommonUtil.convertToTitleCase(
            CommonUtil.mapNullable(
                institution.getOwnerBuildingLookup(), OwnerBuilding::getDescription)));
    inst.setExDept(
        CommonUtil.convertToTitleCase(
            CommonUtil.mapNullable(institution.getExDeptLookup(), ExDept::getDescription)));
    inst.setPaypointNo(Optional.ofNullable(institution.getPaypointNo()).orElse(EMPTY));
    inst.setComponentNo(Optional.ofNullable(institution.getComponetNo()).orElse(EMPTY));
    inst.setExamNo(Optional.ofNullable(institution.getExamNo()).orElse(EMPTY));
    inst.setExamCentre(
        CommonUtil.convertToTitleCase(
            CommonUtil.mapNullable(institution.getExamCentreLookup(), ExamCentre::getDescription)));
    inst.setAddress(CommonUtil.convertToTitleCase(buildAddressString(institution.getAddress())));
    inst.setPostAddress(
        CommonUtil.convertToTitleCase(
            Optional.ofNullable(institution.getAddress())
                .map(Address::getPostAddress)
                .orElse(EMPTY)));
    inst.setGisLatitude(
        Optional.ofNullable(institution.getAddress()).map(Address::getGisLatitude).orElse(EMPTY));
    inst.setGisLongitude(
        Optional.ofNullable(institution.getAddress()).map(Address::getGisLongitude).orElse(EMPTY));
    inst.setDeptMunName(
        CommonUtil.convertToTitleCase(
            CommonUtil.mapNullable(
                institution.getDeptMunNameLookup(), DeptMunName::getDescription)));
    inst.setLocalMunName(
        CommonUtil.convertToTitleCase(
            CommonUtil.mapNullable(
                institution.getLocalMunNameLookup(), LocalMunName::getDescription)));
    inst.setWard(CommonUtil.mapNullable(institution.getWardLookup(), Ward::getDescription));
    inst.setSubPlace(
        CommonUtil.convertToTitleCase(
            CommonUtil.mapNullable(institution.getSubPlaceLookup(), SubPlace::getDescription)));
    inst.setRegion(
        CommonUtil.convertToTitleCase(
            CommonUtil.mapNullable(institution.getRegionLookup(), Region::getDescription)));
    inst.setDistrict(
        CommonUtil.convertToTitleCase(
            CommonUtil.mapNullable(institution.getDistrictLookup(), District::getDescription)));
    inst.setCircuit(
        CommonUtil.convertToTitleCase(
            CommonUtil.mapNullable(institution.getCircuitLookup(), Circuit::getDescription)));
    inst.setAddrInit(
        CommonUtil.convertToTitleCase(
            CommonUtil.mapNullable(institution.getAddrInitLookup(), AddrInit::getDescription)));
    inst.setAddreessee(
        CommonUtil.convertToTitleCase(
            CommonUtil.mapNullable(institution.getAddreesseeLookup(), Addreessee::getDescription)));
    inst.setTownshipVillage(
        CommonUtil.convertToTitleCase(
            CommonUtil.mapNullable(
                institution.getTownshipVillageLookup(), TownshipVillage::getDescription)));
    inst.setTownCity(
        CommonUtil.convertToTitleCase(
            CommonUtil.mapNullable(institution.getTownCityLookup(), TownCity::getDescription)));
    inst.setTelNum(Optional.ofNullable(institution.getTelNum()).orElse(EMPTY));
    inst.setSection(
        CommonUtil.convertToTitleCase(
            Optional.ofNullable(institution.getSection()).map(SectionEnum::getFriendlyName).orElse(EMPTY)));
    inst.setSectionFunction(Optional.ofNullable(institution.getSection21Funct()).orElse(EMPTY));
    inst.setQuantile(Optional.ofNullable(institution.getQuantile()).orElse(EMPTY));
    inst.setNodalArea(Optional.ofNullable(institution.getNodalArea()).orElse(EMPTY));
    inst.setRegistrationDate(convertDateToString(institution.getRegistrationDate()));
    inst.setNoFeeSchool(
        Optional.ofNullable(institution.getNoFeeSchoolEnum()).map(NoFeeSchoolEnum::getFriendlyName).orElse(EMPTY));
    inst.setAllocation(Optional.ofNullable(institution.getAllocation()).orElse(EMPTY));
    inst.setDemorcationFrom(
        CommonUtil.mapNullable(institution.getFemorcationFrom(), Province::getDescription));
    inst.setDemorcationTo(
        CommonUtil.mapNullable(institution.getFemorcationTo(), Province::getDescription));
    inst.setOldNatEmis(Optional.ofNullable(institution.getOldNATEMIS()).orElse(EMPTY));
    inst.setNewNatEmis(Optional.ofNullable(institution.getNewNATEMIS()).orElse(EMPTY));
    inst.setUrbanRural(
        Optional.ofNullable(institution.getUrbanRuralEnum()).map(UrbanRuralEnum::getFriendlyName).orElse(EMPTY));

    inst.setAddressLine1(
        Optional.ofNullable(institution.getAddress()).map(Address::getAddressLine1).orElse(EMPTY));
    inst.setAddressLine2(
        Optional.ofNullable(institution.getAddress()).map(Address::getAddressLine2).orElse(EMPTY));
    inst.setAddressLine3(
        Optional.ofNullable(institution.getAddress()).map(Address::getAddressLine3).orElse(EMPTY));
    inst.setAddressLine4(
        Optional.ofNullable(institution.getAddress()).map(Address::getAddressLine4).orElse(EMPTY));
    inst.setPostCode(Optional.ofNullable(institution.getAddress()).map(Address::getPostCode).orElse(EMPTY));
    inst.setCreateDate(institution.getCreateDate());
    return inst;
  }

  public String buildAddressString(Address address) {
    if (address == null) return EMPTY;
    StringBuilder addressStringBuilder = new StringBuilder();
    appendIfNotNull(addressStringBuilder, address.getAddressLine1());
    appendIfNotNull(addressStringBuilder, address.getAddressLine2());
    appendIfNotNull(addressStringBuilder, address.getAddressLine3());
    appendIfNotNull(addressStringBuilder, address.getAddressLine4());
    appendIfNotNull(addressStringBuilder, address.getPostCode());
    String addr = addressStringBuilder.toString().trim();
    if (addr.endsWith(",")) {
      addr = addr.substring(0, addr.length() - 1);
    }
    return addr;
  }

  private void appendIfNotNull(StringBuilder stringBuilder, String field) {
    if (field != null && !field.isEmpty()) {
      stringBuilder.append(field).append(", ");
    }
  }

  public ReportedInstitution findReportedInst(String refNumber) {
    ReportedInstitutions institution = reportedInstitutionsService.findByRefNumber(refNumber);
    ReportedInstitution institutionDTO = new ReportedInstitution();

    if (institution != null) {
      institutionDTO.setId(institution.getId());
      institutionDTO.setCreateDate(AppConstants.SDF.format(institution.getCreateDate()));
      institutionDTO.setLastUpdateDate(
          institution.getLastUpdateDate() == null
              ? "N/A"
              : AppConstants.SDF.format(institution.getLastUpdateDate()));
      institutionDTO.setInstitutionName(institution.getInstitutionName());
      institutionDTO.setKnownAs(institution.getKnownAs());
      institutionDTO.setRefNumber(institution.getRefNumber());
      institutionDTO.setInvestigatorFeedback(institution.getInvestigatorFeedback());
      institutionDTO.setStatus(institution.getStatus().getFriendlyName());
      institutionDTO.setAdditionalInfo(institution.getAdditionalInfo());
      institutionDTO.setSuccess(true);

      if (institution.getInvestigatorFeedback() == null
          || institution.getInvestigatorFeedback().isEmpty()) {
        institutionDTO.setInvestigatorFeedback(
            "No specific feedback or comments provided at this time.");
      }

      asyncService.saveReportedInstitutionEmail(institution);

    } else {
      log.info("Invalid reference number: {}", refNumber);
      return ReportedInstitution.builder()
          .success(false)
          .errorMessage("Invalid reference number")
          .build();
    }

    return institutionDTO;
  }

  public List<AppConfig> findAppConfigsByCode(String code) {
    List<AppConfig> list = appConfigService.findAllAppConfig();
    if (list != null && !list.isEmpty()) {
      return list.stream().filter(ac -> ac.getCode().equals(code)).collect(Collectors.toList());
    } else {
      return Collections.emptyList();
    }
  }

  public WelcomeDataResponse getWelcomeData() {
    List<AppConfig> appConfigsByCode = findAppConfigsByCode("DATA_PRIVACY_URL");
    if (appConfigsByCode != null && !appConfigsByCode.isEmpty()) {
      return WelcomeDataResponse.builder()
          .success(true)
          .dataPrivacyUrl(appConfigsByCode.get(0).getDescription())
          .build();
    }
    return WelcomeDataResponse.builder()
        .success(false)
        .errorMessage("Welcome data not found")
        .build();
  }

  public ResponseEntity<com.sibiya.c.payload.common.MessageResponse> reportIncident(
      ReportIncidentRequest request) {
    log.info("Received incident report");

    asyncService.reportIncident(request);

    return ResponseEntity.ok(
        com.sibiya.c.payload.common.MessageResponse.builder()
            .success(true)
            .message("Incident reported")
            .build());
  }

  public ResponseEntity<com.sibiya.c.payload.common.MessageResponse> registerSchool(
      RegisterInstitutionRequest request) {
    if (!accountAccess.isSelf(request.getCreatorUserID())) {
      throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot register school for another user");
    }
    if (request.getId() != null) {
      Institution existing = institutionService.findById(request.getId());
      if (existing == null || Boolean.TRUE.equals(existing.getDeleted())) {
        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "School not found");
      }
      if (!accountAccess.isAdmin()
          && (existing.getCreatorUser() == null || !accountAccess.isSelf(existing.getCreatorUser().getId()))) {
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot update school owned by another user");
      }
    }
    if (request.getOfficialInstitutionName() == null || request.getOfficialInstitutionName().trim().isEmpty()
        || request.getNatEmis() == null || request.getNatEmis().trim().isEmpty()
        || request.getDataYear() == null || !request.getDataYear().matches("[0-9]{4}")
        || request.getRegistrationDate() == null || request.getRegistrationDate().trim().isEmpty()
        || request.getSection() == null
        || SectionEnum.fromString(request.getSection()) == null
        || NoFeeSchoolEnum.fromString(request.getNoFeeSchool()) == null
        || UrbanRuralEnum.fromString(request.getUrbanRuralEnum()) == null
        || request.getLearners() < 0 || request.getEducators() < 0) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Required or invalid school registration details");
    }
    try {
      InstStatusEnum.fromString(request.getInstStatus());
      SimpleDateFormat format = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSSX");
      format.setLenient(false);
      java.text.ParsePosition position = new java.text.ParsePosition(0);
      if (format.parse(request.getRegistrationDate(), position) == null
          || position.getIndex() != request.getRegistrationDate().length()) {
        throw new IllegalArgumentException("Invalid date");
      }
    } catch (IllegalArgumentException invalid) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status or registration date");
    }
    if (institutionService.hasDuplicateNatEmis(request)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "NATEMIS already registered");
    }
    log.info("Received school registration request");

    if (request.getId() == null) {
      asyncService.registerSchool(request);
    } else {
      // Preserve the existing owner/admin API boundary, but no existing school
      // can bypass re-approval by submitting its ID to the registration endpoint.
      try {
        institutionService.createOrUpdateInstitution(request, ApprovalStatusEnum.PENDING_APPROVAL);
      } catch (ResponseStatusException ex) {
        throw ex;
      } catch (Exception ex) {
        log.error("School update failed", ex);
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Could not submit the school update");
      }
    }

    return ResponseEntity.ok(
        com.sibiya.c.payload.common.MessageResponse.builder()
            .success(true)
            .message(request.getId() == null ? "School registered" : "School update submitted for approval")
            .build());
  }

  @Transactional
  public ResponseEntity<?> approveInstitution(@Valid ApproveInstitutionRequest request) {
    Institution institution = requirePendingSchool(request.getInstitutionId(), request.getTaskId(), request.getUserId(), request.getReviewVersion());
    User user = userService.findByIdAndDeleted(request.getUserId(), false);
    if (user == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid approver");
    }
    institution.setApprovedBy(user);
    institution.setApprovalStatus(ApprovalStatusEnum.APPROVED);
    institutionService.saveInstitution(institution);
    taskService.completeTask(request.getTaskId());
    if (institution.getCreatorUser() != null) {
      afterCommit(() -> asyncService.sendApprovedInstitutionEmail(
          institution.getCreatorUser(), institution.getOfficialInstitutionName().trim()));
    }
    return ResponseEntity.ok().body(new MessageResponse(false, "Institution approved", null));
  }

  @Transactional
  public ResponseEntity<?> rejectInstitution(@Valid RejectInstitutionRequest request) {
    Institution institution = requirePendingSchool(request.getInstitutionId(), request.getTaskId(), request.getUserId(), request.getReviewVersion());

    List<Long> reasonIds = request.getRejectReasonIdList();
    if (reasonIds == null || reasonIds.isEmpty() || reasonIds.contains(null)
        || new HashSet<>(reasonIds).size() != reasonIds.size()) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Valid distinct reject reasons are required");
    }
    List<RejectReason> rejectReasonList = reasonIds.stream()
        .map(rejectReasonService::findById).collect(Collectors.toList());
    if (rejectReasonList.stream().anyMatch(Objects::isNull)) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid reject reason");
    }

    institution.setApprovalStatus(ApprovalStatusEnum.REJECTED);
    institutionService.saveInstitution(institution);
    for (RejectReason rejectReason : rejectReasonList) {
      InstitutionRejectReason reason = new InstitutionRejectReason();
      reason.setInstitution(institution);
      reason.setRejectReason(rejectReason);
      institutionRejectReasonService.saveInstitutionRejectReason(reason);
    }
    taskService.completeTask(request.getTaskId());
    if (institution.getCreatorUser() != null) {
      afterCommit(() -> asyncService.sendRejectedInstitutionEmail(
          institution.getCreatorUser(), institution.getOfficialInstitutionName().trim(), rejectReasonList));
    }
    return ResponseEntity.ok().body(new MessageResponse(false, "Institution rejected", null));
  }

  private Institution requirePendingSchool(Long institutionId, Long taskId, Long actingUserId, Long reviewVersion) {
    if (!accountAccess.isSelf(actingUserId)) {
      throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Decision maker does not match signed-in user");
    }
    Institution institution = institutionService.findActiveForReview(institutionId);
    if (institution == null || Boolean.TRUE.equals(institution.getDeleted())) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "School not found");
    }
    User supervisor = institution.getSupervisor();
    if (!accountAccess.isAdmin()
        && (supervisor == null || !accountAccess.isSelf(supervisor.getId()))) {
      throw new ResponseStatusException(HttpStatus.FORBIDDEN, "School is assigned to another supervisor");
    }
    Task task = taskService.findById(taskId);
    if (task == null || !Institution.class.getName().equals(task.getClassName())
        || !institutionId.equals(task.getClassId()) || supervisor == null
        || task.getUser() == null || !supervisor.getId().equals(task.getUser().getId())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Open task does not belong to this school");
    }
    if (InstitutionService.UPDATE_REVIEW_TASK.equals(task.getDescription())) {
      if (task.getCreatedByUser() != null && actingUserId.equals(task.getCreatedByUser().getId())) {
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "The editor cannot approve or reject their own update");
      }
      // The existing task ID is reused for later updates; a stale, previously
      // opened approval screen must not approve a new, unseen revision.
      if (reviewVersion == null || institution.getLastUpdateDate() == null
          || !reviewVersion.equals(institution.getLastUpdateDate().getTime())) {
        throw new ResponseStatusException(HttpStatus.CONFLICT, "School details changed. Reopen the approval task to review the latest details");
      }
    }
    ApprovalStatusEnum status = institution.getApprovalStatus();
    if (status != ApprovalStatusEnum.PENDING_APPROVAL && status != ApprovalStatusEnum.REGISTRATION_IN_PROGRESS
        && status != ApprovalStatusEnum.UPDATE_IN_PROGRESS) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "School is not awaiting a decision");
    }
    return institution;
  }

  // Emails are dispatched only once the decision and the matching task are committed together.
  private void afterCommit(Runnable action) {
    TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronizationAdapter() {
      @Override public void afterCommit() { action.run(); }
    });
  }

  public List<ReportedInstitutionDetails> findAllReportedInstitutionDetails() {
    List<ReportedInstitutions> institutionsList =
        reportedInstitutionsService.findAllReportedInstitutions();
    if (!institutionsList.isEmpty()) {
      return institutionsList.stream()
          .map(this::buildReportedInstitutionDetails)
          .collect(Collectors.toList());
    } else {
      return new ArrayList<>();
    }
  }

  public List<ReportedInstitutionDetails> findByInvestigatorOpenInstitution(Long id) {
    User investigator = userService.findByIdAndDeleted(id, false);
    if (investigator == null) return Collections.emptyList();
    List<ReportedInstitutions> institutionsList =
        reportedInstitutionsService.findByInvestigatorAndStatusNot(
            investigator, ReportedInstitutionsStatus.CLOSED);
    List<ReportedInstitutionDetails> responseList = new ArrayList<>();
    if (institutionsList != null) {
      responseList =
          institutionsList.stream()
              .filter(report -> !Boolean.TRUE.equals(report.getDeleted()))
              .map(this::buildReportedInstitutionDetails)
              .collect(Collectors.toList());
    }
    return responseList;
  }

  private ReportedInstitutionDetails buildReportedInstitutionDetails(ReportedInstitutions inst) {
    ReportedInstitutionDetails institutionDetails = new ReportedInstitutionDetails();
    institutionDetails.setId(inst.getId());
    institutionDetails.setCreateDate(inst.getCreateDate());
    institutionDetails.setLastUpdateDate(inst.getLastUpdateDate());
    institutionDetails.setInstitutionName(inst.getInstitutionName().trim());
    institutionDetails.setKnownAs(inst.getKnownAs() != null ? inst.getKnownAs() : "N/A");
    institutionDetails.setRefNumber(inst.getRefNumber());
    institutionDetails.setInvestigationList(buildInvestigationList(inst.getInvestigationList()));
    institutionDetails.setStatus(inst.getStatus().getFriendlyName());
    institutionDetails.setAdditionalInfo(
        inst.getAdditionalInfo() != null ? inst.getAdditionalInfo() : "N/A");
    institutionDetails.setReporterName(
        inst.getReporterName() != null ? inst.getReporterName() : "N/A");
    institutionDetails.setReporterSurname(
        inst.getReporterSurname() != null ? inst.getReporterSurname() : "N/A");
    institutionDetails.setReporterEmail(
        inst.getReporterEmail() != null ? inst.getReporterEmail() : "N/A");
    institutionDetails.setReporterCell(
        inst.getReporterCell() != null ? inst.getReporterCell() : "N/A");
    institutionDetails.setInvestigatorName(
        Optional.ofNullable(inst.getInvestigator()).map(User::getName).orElse("N/A"));
    institutionDetails.setInvestigatorSurname(
        Optional.ofNullable(inst.getInvestigator()).map(User::getSurname).orElse("N/A"));
    institutionDetails.setInvestigatorEmail(
        Optional.ofNullable(inst.getInvestigator()).map(User::getEmail).orElse("N/A"));
    institutionDetails.setInvestigatorCell(
        Optional.ofNullable(inst.getInvestigator()).map(User::getCellNumber).orElse("N/A"));
    institutionDetails.setAddressLine1(inst.getAddressLine1());
    institutionDetails.setAddressLine2(inst.getAddressLine2());
    institutionDetails.setAddressLine3(inst.getAddressLine3());
    institutionDetails.setAddressLine4(inst.getAddressLine4());
    institutionDetails.setPostCode(inst.getPostCode());
    institutionDetails.setTownCity(
        Optional.ofNullable(inst.getTownCityLookup()).map(TownCity::getDescription).orElse("N/A"));
    return institutionDetails;
  }

  private List<InvestigationResponse> buildInvestigationList(
      List<Investigation> investigationList) {
    List<InvestigationResponse> list = new ArrayList<>();
    if (investigationList != null && !investigationList.isEmpty()) {
      list =
          investigationList.stream()
              .map(
                  inv ->
                      InvestigationResponse.builder()
                          .feedbackDetails(inv.getDescription())
                          .createDate(
                              inv.getCreateDate() != null
                                  ? convertDateToString(inv.getCreateDate())
                                  : "N/A")
                          .build())
              .collect(Collectors.toList());
    }
    return list;
  }

  public List<ReportedIncidentsResponse> findMyOpenReportedIncidents(Long id) {
    List<ReportedIncidents> incidentsList =
        reportedIncidentsService.findAllReportedIncidents().stream()
            .filter(
                incident ->
                    // Bug fix #3: getInvestigator() returns null when no INV-role user exists.
                    // The previous code threw NullPointerException, crashing the entire endpoint.
                    incident.getInvestigator() != null
                        && incident.getInvestigator().getId().equals(id)
                        && incident.getStatus() != ReportedInstitutionsStatus.CLOSED)
            .collect(Collectors.toList());

    if (!incidentsList.isEmpty()) {
      return incidentsList.stream()
          .map(this::buildReportedIncidentResponse)
          .collect(Collectors.toList());
    } else {
      return Collections.emptyList();
    }
  }

  public List<ReportedIncidentsResponse> findAllIncidents() {
    try{
      List<ReportedIncidents> incidentsList = reportedIncidentsService.findAllReportedIncidents();
      if (incidentsList != null && !incidentsList.isEmpty()) {
        return incidentsList.stream()
            .map(this::buildReportedIncidentResponse)
            .collect(Collectors.toList());
      } else {
        return Collections.emptyList();
      }
    } catch (Exception e) {
      log.error("Error fetching all incidents", e);
      throw new RuntimeException(e);
    }
  }

  private ReportedIncidentsResponse buildReportedIncidentResponse(ReportedIncidents incidents) {

    ReportedIncidentsResponse response = new ReportedIncidentsResponse();
    response.setId(incidents.getId());
    response.setCreateDate(incidents.getCreateDate());
    response.setLastUpdateDate(incidents.getLastUpdateDate());
    response.setReporterName(
        incidents.isAnonymous() ? "Anonymous" : (incidents.getReporterName() != null ? incidents.getReporterName() : "N/A"));
    response.setReporterSurname(
        !incidents.isAnonymous() && incidents.getReporterSurname() != null ? incidents.getReporterSurname() : "N/A");
    response.setReporterEmail(
        !incidents.isAnonymous() && incidents.getReporterEmail() != null ? incidents.getReporterEmail() : "N/A");
    response.setReporterCellNumber(
        !incidents.isAnonymous() && incidents.getReporterCellNumber() != null ? incidents.getReporterCellNumber() : "N/A");
    response.setType(incidents.getType());
    response.setDate(incidents.getDate());
    response.setTime(incidents.getTime());
    response.setLocation(incidents.getLocation());
    response.setDescription(incidents.getDescription());
    response.setImage(incidents.getImage());
    response.setRefNumber(incidents.getRefNumber());
    response.setInvestigationList(buildInvestigationList(incidents.getInvestigationList()));
    response.setStatus(
        Optional.ofNullable(incidents.getStatus())
            .map(ReportedInstitutionsStatus::getFriendlyName)
            .orElse("Unknown") // or "" if you want empty string instead of null
        );

    response.setInvestigatorName(
        Optional.ofNullable(incidents.getInvestigator()).map(User::getName).orElse("Unknown"));

    response.setInvestigatorSurname(
        Optional.ofNullable(incidents.getInvestigator()).map(User::getSurname).orElse("Unknown"));

    response.setInvestigatorEmail(
        Optional.ofNullable(incidents.getInvestigator()).map(User::getEmail).orElse("Unknown"));

    response.setInvestigatorCell(
        Optional.ofNullable(incidents.getInvestigator())
            .map(User::getCellNumber)
            .orElse("Unknown"));

    response.setAnonymous(incidents.isAnonymous());

    String feedback = incidents.getInvestigatorFeedback();
    response.setInvestigatorFeedback(
        (feedback == null || feedback.isEmpty())
            ? "No specific feedback or comments provided at this time."
            : feedback);

    return response;
  }

  public ResponseEntity<?> deleteInstitutionById(Long id) {
    try {
      institutionService.deleteInstitution(id);
      return ResponseEntity.ok().body(new MessageResponse(true, "School deleted successful", null));
    } catch (ShoolsVerifyException e) {
      return ResponseEntity.badRequest().body(new MessageResponse(false, e.getMessage(), null));
    }
  }

  public DashboardStatisticsResponse getDashboardStatistics() {
    try {
      log.info("Fetching dashboard statistics");

      // Get counts from repositories
      List<Institution> allInstitutions = institutionService.findAllInstitutions();
      long totalSchools = allInstitutions.size();

      long totalLearners = allInstitutions.stream()
          .mapToLong(inst -> inst.getLearnersAndEducators() != null ? inst.getLearnersAndEducators().getLearners() : 0)
          .sum();

      long totalEducators = allInstitutions.stream()
          .mapToLong(inst -> inst.getLearnersAndEducators() != null ? inst.getLearnersAndEducators().getEducators() : 0)
          .sum();

      long totalOpenSchools = allInstitutions.stream()
          .filter(inst -> inst.getInstStatusEnum() == InstStatusEnum.OPEN)
          .count();

      List<ReportedInstitutions> reportedInstitutions = reportedInstitutionsService.findAllReportedInstitutions();
      long totalReportedSchools = reportedInstitutions.size();

      long totalReportedIncidents = reportedIncidentsService.findAllReportedIncidents().size();

      long totalOpenTasks = taskService.findAllTask().stream()
          .filter(task -> !task.isCompleted())
          .count();

      // Build chart data for Reported Incidents
      long closedIncidents = reportedIncidentsService.findAllReportedIncidents().stream()
          .filter(incident -> incident.getStatus() == ReportedInstitutionsStatus.CLOSED)
          .count();
      long openIncidents = totalReportedIncidents - closedIncidents;

      DashboardChartData incidentsChartData = DashboardChartData.builder()
          .labels(Arrays.asList("Open", "Closed"))
          .data(Arrays.asList(openIncidents, closedIncidents))
          .backgroundColor(Arrays.asList("#f5b7b1", "#d7bde2"))
          .hoverBackgroundColor(Arrays.asList("#fadbd8", "#ebdef0"))
          .build();

      // Build chart data for Reported Schools
      long closedSchools = reportedInstitutions.stream()
          .filter(school -> school.getStatus() == ReportedInstitutionsStatus.CLOSED)
          .count();
      long openSchools = totalReportedSchools - closedSchools;

      DashboardChartData schoolsChartData = DashboardChartData.builder()
          .labels(Arrays.asList("Open", "Closed"))
          .data(Arrays.asList(openSchools, closedSchools))
          .backgroundColor(Arrays.asList("#f5b7b1", "#d7bde2"))
          .hoverBackgroundColor(Arrays.asList("#fadbd8", "#ebdef0"))
          .build();

      // Build chart data for Tasks
      long completedTasks = taskService.findAllTask().stream()
          .filter(Task::isCompleted)
          .count();

      DashboardChartData tasksChartData = DashboardChartData.builder()
          .labels(Arrays.asList("Open", "Completed"))
          .data(Arrays.asList(totalOpenTasks, completedTasks))
          .backgroundColor(Arrays.asList("#0b5345", "#f5b7b1"))
          .hoverBackgroundColor(Arrays.asList("#d5f5e3", "#fadbd8"))
          .build();

      return DashboardStatisticsResponse.builder()
          .totalSchools(totalSchools)
          .totalLearners(totalLearners)
          .totalEducators(totalEducators)
          .totalOpenSchools(totalOpenSchools)
          .totalReportedIncidents(totalReportedIncidents)
          .totalReportedSchools(totalReportedSchools)
          .totalOpenTasks(totalOpenTasks)
          .incidentsChartData(incidentsChartData)
          .schoolsChartData(schoolsChartData)
          .tasksChartData(tasksChartData)
          .success(true)
          .errorMessage("")
          .build();

    } catch (Exception e) {
      log.error("Error fetching dashboard statistics", e);
      return DashboardStatisticsResponse.builder()
          .success(false)
          .errorMessage("Failed to fetch dashboard statistics: " + e.getMessage())
          .build();
    }
  }
}
