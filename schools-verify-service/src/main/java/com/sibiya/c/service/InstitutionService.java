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
import java.util.Date;
import java.util.List;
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

    @CacheEvict(value = "institutionsCache", allEntries = true)
    @Transactional(rollbackFor = Exception.class)
    public void createOrUpdateInstitution(
            RegisterInstitutionRequest request, ApprovalStatusEnum status) throws Exception {

        Institution institution = null;


        // Recheck existence and duplicates at the async persistence boundary.
        User user = userRepository.findByIdAndDeleted(request.getCreatorUserID(), false);
        if (user == null) throw new IllegalArgumentException("Invalid school creator");
        if (hasDuplicateNatEmis(request)) throw new IllegalArgumentException("NATEMIS already exists");
        if (request.getId() != null) {
            institution = repository.findById(request.getId());
            if (institution == null || Boolean.TRUE.equals(institution.getDeleted())) {
                throw new IllegalArgumentException("School not found");
            }
        }

        boolean createTask = false;
        if (institution == null) {
            createTask = true;
            institution = new Institution();
            institution.setCreatorUser(user);
        }

        if (institution.getApprovalStatus() == null
                || institution.getApprovalStatus() != ApprovalStatusEnum.REGISTRATION_IN_PROGRESS) {
            institution.setApprovalStatus(status);
        }

        if (institution.getSupervisor() == null) {
            institution.setSupervisor(getSupervisor());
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
        }
    }

    public boolean hasDuplicateNatEmis(RegisterInstitutionRequest request) {
        return repository.findByNatEmisIgnoreCaseAndDeleted(request.getNatEmis().trim(), false).stream()
                .anyMatch(school -> !school.getId().equals(request.getId()));
    }

    public Institution findByUuid(String uuid) {
        return repository.findByUuidAndDeleted(uuid, false);
    }

    public Institution findById(Long id) {
        return repository.findById(id);
    }

    @CacheEvict(value = "institutionsCache", allEntries = true)
    public void deleteInstitution(Long id) throws ShoolsVerifyException {
        Institution inst = repository.findById(id);
        if (inst != null) {
            inst.setDeleted(true);
            repository.save(inst);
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
