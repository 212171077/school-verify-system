package com.sibiya.c.service;

import com.sibiya.c.exeption.ShoolsVerifyException;
import com.sibiya.c.mail.MailSender;
import com.sibiya.c.model.dto.Mail;
import com.sibiya.c.model.dto.RegisterInstitutionRequest;
import com.sibiya.c.model.entities.*;
import com.sibiya.c.model.enums.ApprovalStatusEnum;
import com.sibiya.c.model.enums.InstStatusEnum;
import com.sibiya.c.model.enums.NoFeeSchoolEnum;
import com.sibiya.c.model.enums.SectionEnum;
import com.sibiya.c.model.enums.UrbanRuralEnum;
import com.sibiya.c.repository.entities.*;
import com.sibiya.c.repository.lookups.*;
import com.sibiya.c.utils.CommonUtil;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import com.fasterxml.jackson.databind.JsonNode;
import java.util.Date;
import java.util.Map;
import java.util.LinkedHashMap;
import java.util.function.Function;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.sibiya.c.model.lookups.*;
import java.util.List;
import java.util.Set;
import java.util.Optional;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@AllArgsConstructor
public class InstitutionService {
    private final InstitutionRepository repository;
    private final UserRepository userRepository;
    private final ProvinceRepository provinceRepository;
    private final SectorRepository sectorRepository;
    private final TypeDoERepository typeDoERepository;
    private final PhasePEDRepository phasePEDRepository;
    private final SpecialisationRepository specialisationRepository;
    private final OwnerLandRepository ownerLandRepository;
    private final OwnerBuildingRepository ownerBuildingRepository;
    private final ExDeptRepository exDeptRepository;
    private final ExamCentreRepository examCentreRepository;
    private final DeptMunNameRepository deptMunNameRepository;
    private final LocalMunNameRepository localMunNameRepository;
    private final WardRepository wardRepository;
    private final SubPlaceRepository subPlaceRepository;
    private final RegionRepository regionRepository;
    private final DistrictRepository districtRepository;
    private final CircuitRepository circuitRepository;
    private final AddrInitRepository addrInitRepository;
    private final AddreesseeRepository addreesseeRepository;
    private final AddressRepository addressRepository;
    private final TownshipVillageRepository townshipVillageRepository;
    private final TownCityRepository townCityRepository;
    private final LearnersAndEducatorsRepository learnersAndEducatorsRepository;
    private final RoleRepository roleRepository;
    private final UserRoleRepository userRoleRepository;
    private final TaskRepository taskRepository;
    private final MailSender mailSender;

    private static Date getRegistrationDate(RegisterInstitutionRequest request) {
        try {
            return new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSSX").parse(request.getRegistrationDate());
        } catch (ParseException e) {
            throw new RuntimeException(e);
        }
    }

    @Cacheable("institutionsCache")
    public List<Institution> findAllInstitutions() {
        long startTime = System.currentTimeMillis();
        List<Institution> institutions = repository.findByDeleted(false);
        log.info("Find all institutions executed in " + (System.currentTimeMillis() - startTime) + " milliseconds.");
        return institutions;
    }

    @CacheEvict(value = {"institutionsCache", "tasks"}, allEntries = true)
    @Transactional(rollbackFor = Exception.class)
    public void createOrUpdateInstitution(
            RegisterInstitutionRequest request, ApprovalStatusEnum status) throws Exception {

        Institution institution = null;


        // Recheck existence and duplicates at the async persistence boundary.
        User user = userRepository.findByIdAndDeleted(request.getCreatorUserID(), false);
        if (user == null) throw new IllegalArgumentException("Invalid school creator");
        if (hasDuplicateNatEmis(request)) throw new IllegalArgumentException("NATEMIS already exists");
        if (request.getId() != null) {
            institution = repository.findActiveForUpdate(request.getId());
            if (institution == null || Boolean.TRUE.equals(institution.getDeleted())) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "School not found");
            }
            requireNoPendingReview(institution);
        }

        boolean createTask = false;
        if (institution == null) {
            createTask = true;
            institution = new Institution();
            institution.setCreatorUser(user);
        }

        if (createTask) {
            institution.setApprovalStatus(status);
            if (institution.getSupervisor() == null) institution.setSupervisor(getSupervisor());
        }

        if (institution.getCreateDate() == null) institution.setCreateDate(new Date());
        institution.setLastUpdateDate(new Date());
        institution.setLastUpdateUser(user);
        institution.setOfficialInstitutionName(request.getOfficialInstitutionName());
        institution.setDataYear(request.getDataYear());
        institution.setNatEmis(request.getNatEmis().trim());
        institution.setInstStatusEnum(InstStatusEnum.fromString(request.getInstStatus()));
        institution.setProvinceLookup(provinceRepository.findByDescription(request.getProvince()));
        institution.setSectorLookup(sectorRepository.findByDescription(request.getSector()));
        institution.setTypeDoELookup(typeDoERepository.findByDescription(request.getTypeDoE()));
        institution.setPhasePEDLookup(phasePEDRepository.findByDescription(request.getPhasePED()));
        institution.setSpecialisationLookup(specialisationRepository.findByDescription(request.getSpecialisation()));
        institution.setOwnerLandLookup(ownerLandRepository.findByDescription(request.getOwnerLand()));
        institution.setOwnerBuildingLookup(ownerBuildingRepository.findByDescription(request.getOwnerBuilding()));
        institution.setExDeptLookup(exDeptRepository.findByDescription(request.getExDept()));
        institution.setPaypointNo(request.getPaypointNo());
        institution.setComponetNo(request.getComponentNo());
        institution.setExamNo(request.getExamNo());
        institution.setExamCentreLookup(examCentreRepository.findByDescription(request.getExamCentre()));
        institution.setAddress(getAddress(request, institution, user));
        institution.setDeptMunNameLookup(deptMunNameRepository.findByDescription(request.getDeptMunName()));
        institution.setLocalMunNameLookup(localMunNameRepository.findByDescription(request.getLocalMunName()));
        institution.setWardLookup(wardRepository.findByDescription(request.getWard()));
        institution.setSubPlaceLookup(subPlaceRepository.findByDescription(request.getSubPlace()));
        institution.setRegionLookup(regionRepository.findByDescription(request.getRegion()));
        institution.setDistrictLookup(districtRepository.findByDescription(request.getDistrict()));
        institution.setCircuitLookup(circuitRepository.findByDescription(request.getCircuit()));
        institution.setAddrInitLookup(addrInitRepository.findByDescription(request.getAddrInit()));
        institution.setAddreesseeLookup(addreesseeRepository.findByDescription(request.getAddressee()));
        institution.setTownshipVillageLookup(townshipVillageRepository.findByDescription(request.getTownshipVillage()));
        institution.setTownCityLookup(townCityRepository.findByDescription(request.getTownCity()));
        institution.setTelNum(request.getTelNum());
        institution.setSection(SectionEnum.fromString(request.getSection()));
        institution.setSection21Funct(request.getSectionFunction());
        institution.setQuantile(request.getQuantile());
        institution.setNodalArea(request.getNodalArea());
        institution.setRegistrationDate(getRegistrationDate(request));
        institution.setNoFeeSchoolEnum(NoFeeSchoolEnum.fromString(request.getNoFeeSchool()));
        institution.setAllocation(request.getAllocation());
        institution.setFemorcationFrom(provinceRepository.findByDescription(request.getDemarcationFrom()));
        institution.setFemorcationTo(provinceRepository.findByDescription(request.getDemarcationTo()));
        institution.setOldNATEMIS(request.getOldNatEmis());
        institution.setNewNATEMIS(request.getNewNatEmis());
        institution.setUrbanRuralEnum(UrbanRuralEnum.fromString(request.getUrbanRuralEnum()));
        institution.setLearnersAndEducators(getLearnersAndEducators(request, institution, user));
        institution.setDeleted(false);

        repository.save(institution);

        if (createTask) {
            createInstitutionRegTask(
                    institution.getSupervisor(),user, Institution.class.getName(), institution.getId(), institution.getUuid());
        } else {
            submitUpdateForApproval(institution, user);
        }
    }


    // Administrative corrections use an allowlisted partial edit. Once submitted
    // the school must be reviewed again, just like a confirmed Tertiary Verify edit.
    // The persistent school identity, original creator and unrelated data stay intact.
    @Transactional(readOnly = true)
    public Map<String, Object> getSchoolEditor(Long id) {
        Institution school = requireEditableSchool(id);
        Map<String, Object> values = new LinkedHashMap<>();
        values.put("officialInstitutionName", school.getOfficialInstitutionName());
        values.put("natEmis", school.getNatEmis());
        values.put("dataYear", school.getDataYear());
        values.put("paypointNo", school.getPaypointNo());
        values.put("componentNo", school.getComponetNo());
        values.put("examNo", school.getExamNo());
        values.put("telNum", school.getTelNum());
        values.put("sectionFunction", school.getSection21Funct());
        values.put("quantile", school.getQuantile());
        values.put("nodalArea", school.getNodalArea());
        values.put("allocation", school.getAllocation());
        values.put("oldNatEmis", school.getOldNATEMIS());
        values.put("newNatEmis", school.getNewNATEMIS());
        values.put("province", description(school.getProvinceLookup(), Province::getDescription));
        values.put("sector", description(school.getSectorLookup(), Sector::getDescription));
        values.put("typeDoE", description(school.getTypeDoELookup(), TypeDoE::getDescription));
        values.put("phasePED", description(school.getPhasePEDLookup(), PhasePED::getDescription));
        values.put("specialisation", description(school.getSpecialisationLookup(), Specialisation::getDescription));
        values.put("ownerLand", description(school.getOwnerLandLookup(), OwnerLand::getDescription));
        values.put("ownerBuilding", description(school.getOwnerBuildingLookup(), OwnerBuilding::getDescription));
        values.put("exDept", description(school.getExDeptLookup(), ExDept::getDescription));
        values.put("examCentre", description(school.getExamCentreLookup(), ExamCentre::getDescription));
        values.put("deptMunName", description(school.getDeptMunNameLookup(), DeptMunName::getDescription));
        values.put("localMunName", description(school.getLocalMunNameLookup(), LocalMunName::getDescription));
        values.put("ward", description(school.getWardLookup(), Ward::getDescription));
        values.put("subPlace", description(school.getSubPlaceLookup(), SubPlace::getDescription));
        values.put("region", description(school.getRegionLookup(), Region::getDescription));
        values.put("district", description(school.getDistrictLookup(), District::getDescription));
        values.put("circuit", description(school.getCircuitLookup(), Circuit::getDescription));
        values.put("addrInit", description(school.getAddrInitLookup(), AddrInit::getDescription));
        values.put("addressee", description(school.getAddreesseeLookup(), Addreessee::getDescription));
        values.put("townshipVillage", description(school.getTownshipVillageLookup(), TownshipVillage::getDescription));
        values.put("townCity", description(school.getTownCityLookup(), TownCity::getDescription));
        values.put("demarcationFrom", description(school.getFemorcationFrom(), Province::getDescription));
        values.put("demarcationTo", description(school.getFemorcationTo(), Province::getDescription));
        values.put("instStatus", school.getInstStatusEnum() == null ? null : school.getInstStatusEnum().name());
        values.put("section", school.getSection() == null ? null : school.getSection().name());
        values.put("noFeeSchool", school.getNoFeeSchoolEnum() == null ? null : school.getNoFeeSchoolEnum().name());
        values.put("urbanRuralEnum", school.getUrbanRuralEnum() == null ? null : school.getUrbanRuralEnum().name());
        values.put("registrationDate", SchoolVerifyService.convertDateToString(school.getRegistrationDate()));
        Address address = school.getAddress();
        values.put("addressLine1", address == null ? null : address.getAddressLine1());
        values.put("addressLine2", address == null ? null : address.getAddressLine2());
        values.put("addressLine3", address == null ? null : address.getAddressLine3());
        values.put("addressLine4", address == null ? null : address.getAddressLine4());
        values.put("postCode", address == null ? null : address.getPostCode());
        values.put("postAddress", address == null ? null : address.getPostAddress());
        LearnersAndEducators counts = school.getLearnersAndEducators();
        values.put("learners", counts == null ? null : counts.getLearners());
        values.put("educators", counts == null ? null : counts.getEducators());
        return values;
    }

    @CacheEvict(value = {"institutionsCache", "tasks"}, allEntries = true)
    @Transactional
    public void editSchool(Long id, Map<String, JsonNode> changes, Long actorId) {
        Institution school = repository.findActiveForUpdate(id);
        if (school == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "School not found");
        requireNoPendingReview(school);
        User actor = userRepository.findByIdAndDeleted(actorId, false);
        if (actor == null) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid administrator");
        if (changes == null || changes.isEmpty()) throw invalidEdit("No changes provided");
        Address address = school.getAddress();
        LearnersAndEducators counts = school.getLearnersAndEducators();
        boolean addressChanged = false;
        boolean countsChanged = false;
        for (Map.Entry<String, JsonNode> entry : changes.entrySet()) {
            String field = entry.getKey();
            JsonNode value = entry.getValue();
            switch (field) {
                case "officialInstitutionName": school.setOfficialInstitutionName(editText(value, field, 250, true)); break;
                case "natEmis":
                    String emis = editText(value, field, 250, true);
                    if (repository.findByNatEmisIgnoreCaseAndDeleted(emis, false).stream().anyMatch(other -> !id.equals(other.getId()))) {
                        throw new ResponseStatusException(HttpStatus.CONFLICT, "NATEMIS already registered");
                    }
                    school.setNatEmis(emis);
                    break;
                case "dataYear":
                    String year = editText(value, field, 4, true);
                    if (!year.matches("[0-9]{4}")) throw invalidEdit("Invalid data year");
                    school.setDataYear(year);
                    if (counts != null) countsChanged = true;
                    break;
                case "paypointNo": school.setPaypointNo(editText(value, field, 250, false)); break;
                case "componentNo": school.setComponetNo(editText(value, field, 250, false)); break;
                case "examNo": school.setExamNo(editText(value, field, 250, false)); break;
                case "telNum": school.setTelNum(editText(value, field, 15, false)); break;
                case "sectionFunction": school.setSection21Funct(editText(value, field, 250, false)); break;
                case "quantile": school.setQuantile(editText(value, field, 250, false)); break;
                case "nodalArea": school.setNodalArea(editText(value, field, 250, false)); break;
                case "allocation": school.setAllocation(editText(value, field, 255, false)); break;
                case "oldNatEmis": school.setOldNATEMIS(editText(value, field, 255, false)); break;
                case "newNatEmis": school.setNewNATEMIS(editText(value, field, 255, false)); break;
                case "province": school.setProvinceLookup(editLookup(value, field, provinceRepository::findByDescription)); break;
                case "sector": school.setSectorLookup(editLookup(value, field, sectorRepository::findByDescription)); break;
                case "typeDoE": school.setTypeDoELookup(editLookup(value, field, typeDoERepository::findByDescription)); break;
                case "phasePED": school.setPhasePEDLookup(editLookup(value, field, phasePEDRepository::findByDescription)); break;
                case "specialisation": school.setSpecialisationLookup(editLookup(value, field, specialisationRepository::findByDescription)); break;
                case "ownerLand": school.setOwnerLandLookup(editLookup(value, field, ownerLandRepository::findByDescription)); break;
                case "ownerBuilding": school.setOwnerBuildingLookup(editLookup(value, field, ownerBuildingRepository::findByDescription)); break;
                case "exDept": school.setExDeptLookup(editLookup(value, field, exDeptRepository::findByDescription)); break;
                case "examCentre": school.setExamCentreLookup(editLookup(value, field, examCentreRepository::findByDescription)); break;
                case "deptMunName": school.setDeptMunNameLookup(editLookup(value, field, deptMunNameRepository::findByDescription)); break;
                case "localMunName": school.setLocalMunNameLookup(editLookup(value, field, localMunNameRepository::findByDescription)); break;
                case "ward": school.setWardLookup(editLookup(value, field, wardRepository::findByDescription)); break;
                case "subPlace": school.setSubPlaceLookup(editLookup(value, field, subPlaceRepository::findByDescription)); break;
                case "region": school.setRegionLookup(editLookup(value, field, regionRepository::findByDescription)); break;
                case "district": school.setDistrictLookup(editLookup(value, field, districtRepository::findByDescription)); break;
                case "circuit": school.setCircuitLookup(editLookup(value, field, circuitRepository::findByDescription)); break;
                case "addrInit": school.setAddrInitLookup(editLookup(value, field, addrInitRepository::findByDescription)); break;
                case "addressee": school.setAddreesseeLookup(editLookup(value, field, addreesseeRepository::findByDescription)); break;
                case "townshipVillage": school.setTownshipVillageLookup(editLookup(value, field, townshipVillageRepository::findByDescription)); break;
                case "townCity": school.setTownCityLookup(editLookup(value, field, townCityRepository::findByDescription)); break;
                case "demarcationFrom": school.setFemorcationFrom(editLookup(value, field, provinceRepository::findByDescription)); break;
                case "demarcationTo": school.setFemorcationTo(editLookup(value, field, provinceRepository::findByDescription)); break;
                case "instStatus": school.setInstStatusEnum(editEnum(value, field, InstStatusEnum.class)); break;
                case "section": school.setSection(editEnum(value, field, SectionEnum.class)); break;
                case "noFeeSchool": school.setNoFeeSchoolEnum(editEnum(value, field, NoFeeSchoolEnum.class)); break;
                case "urbanRuralEnum": school.setUrbanRuralEnum(editEnum(value, field, UrbanRuralEnum.class)); break;
                case "registrationDate":
                    String date = editText(value, field, 10, false);
                    if (date.isEmpty()) school.setRegistrationDate(null);
                    else {
                        SimpleDateFormat format = new SimpleDateFormat("yyyy-MM-dd");
                        format.setLenient(false);
                        java.text.ParsePosition pos = new java.text.ParsePosition(0);
                        Date parsed = format.parse(date, pos);
                        if (parsed == null || pos.getIndex() != date.length() || !date.matches("[0-9]{4}-[0-9]{2}-[0-9]{2}")) {
                            throw invalidEdit("Invalid registration date");
                        }
                        school.setRegistrationDate(parsed);
                    }
                    break;
                case "addressLine1":
                    if (address == null) address = newEditAddress();
                    address.setAddressLine1(editText(value, field, 255, false));
                    addressChanged = true;
                    break;
                case "addressLine2":
                    if (address == null) address = newEditAddress();
                    address.setAddressLine2(editText(value, field, 255, false));
                    addressChanged = true;
                    break;
                case "addressLine3":
                    if (address == null) address = newEditAddress();
                    address.setAddressLine3(editText(value, field, 255, false));
                    addressChanged = true;
                    break;
                case "addressLine4":
                    if (address == null) address = newEditAddress();
                    address.setAddressLine4(editText(value, field, 255, false));
                    addressChanged = true;
                    break;
                case "postCode":
                    if (address == null) address = newEditAddress();
                    address.setPostCode(editText(value, field, 255, false));
                    addressChanged = true;
                    break;
                case "postAddress":
                    if (address == null) address = newEditAddress();
                    address.setPostAddress(editText(value, field, 255, false));
                    addressChanged = true;
                    break;
                case "learners":
                    if (counts == null) {
                        counts = new LearnersAndEducators();
                        counts.setCreateDate(new Date());
                    }
                    counts.setLearners(editCount(value, field));
                    countsChanged = true;
                    break;
                case "educators":
                    if (counts == null) {
                        counts = new LearnersAndEducators();
                        counts.setCreateDate(new Date());
                    }
                    counts.setEducators(editCount(value, field));
                    countsChanged = true;
                    break;
                default: throw invalidEdit("Unknown or read-only school field: " + field);
            }
        }
        Date now = new Date();
        if (addressChanged) {
            address.setLastUpdateDate(now);
            address.setLastUpdateUser(actor);
            school.setAddress(addressRepository.save(address));
        }
        if (countsChanged) {
            if (school.getDataYear() != null && school.getDataYear().matches("[0-9]{4}")) {
                counts.setYear(Integer.valueOf(school.getDataYear()));
            }
            counts.setLastUpdateDate(now);
            counts.setLastUpdateUser(actor);
            school.setLearnersAndEducators(learnersAndEducatorsRepository.save(counts));
        }
        school.setLastUpdateDate(now);
        school.setLastUpdateUser(actor);
        submitUpdateForApproval(school, actor);
    }

    public static final String UPDATE_REVIEW_TASK = "Approve updated school";

    private void requireNoPendingReview(Institution school) {
        ApprovalStatusEnum status = school.getApprovalStatus();
        if (status == ApprovalStatusEnum.PENDING_APPROVAL || status == ApprovalStatusEnum.REGISTRATION_IN_PROGRESS
                || status == ApprovalStatusEnum.UPDATE_IN_PROGRESS) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This school is already awaiting review");
        }
    }

    private User reviewSupervisor(Institution school, User editor) {
        Role role = roleRepository.findByCode("ROLE_SPVS");
        if (role == null) throw new ResponseStatusException(HttpStatus.CONFLICT, "No eligible supervisor found");
        List<UserRole> eligible = userRoleRepository.findAssignableByRole(role);
        User preferred = school.getSupervisor();
        User selected = null;
        long lowest = Long.MAX_VALUE;
        for (UserRole assignment : eligible) {
            User candidate = assignment.getUser();
            if (candidate == null || candidate.getId().equals(editor.getId())) continue;
            if (preferred != null && candidate.getId().equals(preferred.getId())) return candidate;
            long workload = repository.countBySupervisorAndDeleted(candidate, false);
            if (workload < lowest) { selected = candidate; lowest = workload; }
        }
        if (selected == null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "No eligible supervisor is available to review this update");
        }
        return selected;
    }

    private void submitUpdateForApproval(Institution school, User editor) {
        User reviewer = reviewSupervisor(school, editor);
        school.setSupervisor(reviewer);
        school.setApprovalStatus(ApprovalStatusEnum.PENDING_APPROVAL);
        // A previous approval is not a valid approval of the new details.
        school.setApprovedBy(null);
        repository.save(school);

        // The existing task schema permits one task per school. Reopen the previous
        // task (or create it for a legacy imported school) rather than inserting a
        // duplicate primary review task or changing the production schema.
        List<Task> tasks = taskRepository.findByClassIdAndClassName(school.getId(), Institution.class.getName());
        Task task = tasks.stream().max(java.util.Comparator.comparing(Task::getId)).orElseGet(Task::new);
        Date now = new Date();
        if (task.getId() == null) task.setCreateDate(now);
        task.setDescription(UPDATE_REVIEW_TASK);
        task.setObjective("Review and approve or reject the school update.");
        task.setUrl("#/dashboard/pages/school-approval?uuid=" + school.getUuid());
        task.setUser(reviewer);
        task.setCreatedByUser(editor);
        task.setClassId(school.getId());
        task.setClassName(Institution.class.getName());
        task.setCompleted(false);
        task.setDeleted(false);
        task.setImage("institution-reg.png");
        task.setLastUpdateDate(now);
        task.setDeadline(CommonUtil.addDaysToDate(now, 15));
        taskRepository.save(task);

        // Queue the existing notification mechanism within the same transaction.
        Mail mail = new Mail();
        mail.setFrom("info@schoolverify.co.za");
        mail.setTo(new String[] {reviewer.getEmail()});
        mail.setCc(new String[] {reviewer.getEmail()});
        mail.setSubject(UPDATE_REVIEW_TASK);
        mail.setContent("<p>A school record has been updated and requires your review.</p>"
                + "<p>Sign in to School Verify and open the Approve updated school task to approve or reject the changes.</p>");
        mailSender.saveEmail(mail);
    }

    private Institution requireEditableSchool(Long id) {
        Institution school = repository.findById(id);
        if (school == null || Boolean.TRUE.equals(school.getDeleted())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "School not found");
        }
        return school;
    }

    private static Address newEditAddress() {
        Address address = new Address();
        address.setCreateDate(new Date());
        address.setAddressLine1("");
        address.setAddressLine2("");
        return address;
    }

    private static <T> String description(T lookup, Function<T, String> getter) {
        return lookup == null ? null : getter.apply(lookup);
    }

    private static ResponseStatusException invalidEdit(String reason) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, reason);
    }

    private static String editText(JsonNode value, String field, int maxLength, boolean required) {
        if (value == null || !value.isTextual()) throw invalidEdit("Invalid " + field);
        String text = value.asText().trim();
        if (text.length() > maxLength || (required && text.isEmpty())) throw invalidEdit("Invalid " + field);
        return text;
    }

    private static <T> T editLookup(JsonNode value, String field, Function<String, T> find) {
        String label = editText(value, field, 500, false);
        if (label.isEmpty()) return null;
        T lookup = find.apply(label);
        if (lookup == null) throw invalidEdit("Unknown " + field);
        return lookup;
    }

    private static <E extends Enum<E>> E editEnum(JsonNode value, String field, Class<E> type) {
        String name = editText(value, field, 30, false);
        if (name.isEmpty()) {
            if ("instStatus".equals(field)) throw invalidEdit("Operating status is required");
            return null;
        }
        try {
            return Enum.valueOf(type, name);
        } catch (IllegalArgumentException e) {
            throw invalidEdit("Invalid " + field);
        }
    }

    private static Integer editCount(JsonNode value, String field) {
        if (value == null || value.isNull()) return null;
        if (!value.isIntegralNumber() || !value.canConvertToInt() || value.intValue() < 0) {
            throw invalidEdit("Invalid " + field);
        }
        return value.intValue();
    }

    public boolean hasDuplicateNatEmis(RegisterInstitutionRequest request) {
        return repository.findByNatEmisIgnoreCaseAndDeleted(request.getNatEmis().trim(), false).stream()
                .anyMatch(school -> !school.getId().equals(request.getId()));
    }

    public Set<Long> findLegacyVerifiedIds() {
        return repository.findLegacyVerifiedIds(Institution.class.getName());
    }

    public Institution findByUuid(String uuid) {
        return repository.findByUuidAndDeleted(uuid, false);
    }

    public Institution findById(Long id) {
        return repository.findById(id);
    }

    public Institution findActiveForReview(Long id) {
        return repository.findActiveForUpdate(id);
    }

    @CacheEvict(value = {"institutionsCache", "tasks"}, allEntries = true)
    @Transactional(rollbackFor = Exception.class)
    public void deleteInstitution(Long id) throws ShoolsVerifyException {
        Institution inst = repository.findActiveForUpdate(id);
        if (inst != null) {
            inst.setDeleted(true);
            repository.save(inst);
            for (Task task : taskRepository.findByClassIdAndClassName(id, Institution.class.getName())) {
                if (!task.isCompleted() && !Boolean.TRUE.equals(task.getDeleted())) {
                    task.setDeleted(true);
                    task.setLastUpdateDate(new Date());
                    taskRepository.save(task);
                }
            }
        } else {
            log.warn("Institution with ID {} not found for deletion.", id);
            throw new ShoolsVerifyException("Institution with ID " + id + " not found for deletion.");
        }
    }

    @CacheEvict(value = "institutionsCache", allEntries = true)
    public void saveInstitution(Institution institution) {
        repository.save(institution);
    }

    public User getSupervisor() throws Exception {
        User user = null;
        Optional<Role> supervisorRole = Optional.ofNullable(roleRepository.findByCode("ROLE_SPVS"));
        if (supervisorRole.isPresent()) {
            List<UserRole> userRoleList = userRoleRepository.findAssignableByRole(supervisorRole.get());
            if (userRoleList != null && !userRoleList.isEmpty()) {
                long count = repository.countBySupervisorAndDeleted(userRoleList.get(0).getUser(), false);
                user = userRoleList.get(0).getUser();
                userRoleList.remove(userRoleList.get(0));
                for (UserRole ur : userRoleList) {
                    long tempCount = repository.countBySupervisorAndDeleted(ur.getUser(), false);
                    if (tempCount < count) {
                        count = tempCount;
                        user = ur.getUser();
                    }
                }
            }
        }
        if (user == null) {
            throw new Exception("No supervisor to approve this institution details found");
        }
        return user;
    }

    private void createInstitutionRegTask(User supervisor, User createdBy, String className, Long classId, String uuid) {
        Task task = new Task();
        task.setDescription("Approve registered school");
        task.setUrl("#/dashboard/pages/school-approval?uuid=".concat(uuid));
        task.setUser(supervisor);
        task.setCompleted(false);
        task.setImage("institution-reg.png");
        task.setCreateDate(new Date());
        task.setLastUpdateDate(new Date());
        task.setDeleted(false);
        task.setClassId(classId);
        task.setClassName(className);
        task.setObjective("This task pertains to approving the registration of a school.");
        task.setDeadline(CommonUtil.addDaysToDate(new Date(), 15));
        task.setCreatedByUser(createdBy);
        taskRepository.save(task);
        sendTaskCreationEmail(supervisor);
    }

    private LearnersAndEducators getLearnersAndEducators(RegisterInstitutionRequest request, Institution institution, User user) {
        LearnersAndEducators learnersAndEducators = institution.getLearnersAndEducators();

        if (learnersAndEducators == null) {
            learnersAndEducators = new LearnersAndEducators();
            learnersAndEducators.setCreateDate(new Date());
        }

        learnersAndEducators.setLearners(request.getLearners());
        learnersAndEducators.setEducators(request.getEducators());
        learnersAndEducators.setYear(Integer.valueOf(request.getDataYear()));
        learnersAndEducators.setLastUpdateDate(new Date());
        learnersAndEducators.setLastUpdateUser(user);

        learnersAndEducatorsRepository.save(learnersAndEducators);

        return learnersAndEducators;
    }

    private Address getAddress(RegisterInstitutionRequest request, Institution institution, User user) {
        Address address = institution.getAddress();

        if (address == null) {
            address = new Address();
            address.setCreateDate(new Date());
        }

        address.setAddressLine1(request.getAddressLine1());
        address.setAddressLine2(request.getAddressLine2());
        address.setAddressLine3(request.getAddressLine3());
        address.setAddressLine4(request.getAddressLine4());
        address.setPostCode(request.getPostCode());
        address.setLastUpdateDate(new Date());
        address.setLastUpdateUser(user);
        address.setPostAddress(request.getPostAddress());

        addressRepository.save(address);

        return address;
    }

    private void sendTaskCreationEmail(User u) {
        String mssg =
                "<p>We hope this message finds you well. "
                        + "An important task has been assigned to "
                        + "you regarding approval of a registered school. "
                        + "To access and action the task, please follow the steps below:</p>"
                        + "<ul>"
                        + "<li><strong>Log in: </strong> Visit our School Verify "
                        + "website and log in to your account using your credentials.</li>"
                        + "<li><strong>Notification Icon: </strong> Once logged in, "
                        + "locate the notification icon (usually represented by a bell icon) "
                        + "on the top navigation bar of the website.</li>"
                        + "<li><strong>Click on Task:</strong> Click on the "
                        + "notification icon to open the dropdown menu. You "
                        + "should see a task titled Approve registered school. "
                        + "Click on this task to access the details.</li>"
                        + "<p>If you encounter any issues or have questions "
                        + "during the approval process, please don't "
                        + "hesitate to reach out to our support team</p>";

        try {
            String welcome = "<p>Dear #NAME#,</p>" + mssg;
            welcome = welcome.replaceAll("#NAME#", u.getName() + " " + u.getSurname());
            Mail mail = new Mail();
            mail.setContent(welcome);
            mail.setFrom("info@schoolverify.co.za");
            String[] to = {u.getEmail()};
            mail.setTo(to);
            mail.setSubject("Approve registered school");
            mail.setCc(to);
            mailSender.saveEmail(mail);
        } catch (Exception e) {
            log.error("Error: ", e);
        }
    }

    @CacheEvict(value = "institutionsCache", allEntries = true)
    public void evictCache() {
        log.info("Refreshing institutionsCache");
    }
}
