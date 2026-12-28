package com.sibiya.c.e2e;

import java.util.*;
import javax.persistence.EntityManager;
import javax.persistence.PersistenceContext;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.SmartInitializingSingleton;
import org.springframework.cache.CacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import com.sibiya.c.model.entities.*;
import com.sibiya.c.model.enums.*;
import com.sibiya.c.model.lookups.*;

@Configuration
@Profile("e2e")
public class E2eConfiguration {
  @PersistenceContext private EntityManager em;
  private final Date now = new Date();

  @Bean public JavaMailSender e2eMailSender(
      @Value("${SV_E2E_SMTP_HOST:mailpit}") String host,
      @Value("${SV_E2E_SMTP_PORT:1025}") int port) {
    JavaMailSenderImpl sender = new JavaMailSenderImpl();
    sender.setHost(host);
    sender.setPort(port);
    Properties p = new Properties();
    p.put("mail.smtp.auth", "false");
    p.put("mail.smtp.starttls.enable", "false");
    p.put("mail.smtp.connectiontimeout", "5000");
    p.put("mail.smtp.timeout", "5000");
    sender.setJavaMailProperties(p);
    return sender;
  }

  @Bean public SmartInitializingSingleton e2eSeed(
      JdbcTemplate jdbc, TransactionTemplate transaction, PasswordEncoder encoder,
      CacheManager cache, E2eReady ready) {
    return () -> {
      // The app uses config codes longer than the JPA mapping (length 10).
      // Widen only this test-generated column before seeding.
      jdbc.execute("ALTER TABLE app_config MODIFY code VARCHAR(100)");
      // Hibernate sees both the User many-to-many join and the explicit UserRole
      // entity, and can assign IDENTITY to user_id instead of id on generated DDL.
      // Match the UserRole entity's intended production shape in the empty test schema.
      jdbc.execute("DROP TABLE user_roles");
      jdbc.execute("CREATE TABLE user_roles (id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY, "
          + "user_id BIGINT NOT NULL, role_id BIGINT NOT NULL, create_date DATETIME, last_update_date DATETIME, last_update_user BIGINT, "
          + "UNIQUE (user_id, role_id), FOREIGN KEY (user_id) REFERENCES users(id), "
          + "FOREIGN KEY (role_id) REFERENCES role(id))");
      transaction.execute(status -> {
        seed(encoder);
        em.flush();
        return null;
      });
      cache.getCacheNames().forEach(name -> { if (cache.getCache(name) != null) cache.getCache(name).clear(); });
      ready.markReady();
    };
  }

  private final Map<Class<?>,Object> lookups = new HashMap<>();
  private void seed(PasswordEncoder encoder) {
    for (Class<?> type : Arrays.asList(AddrInit.class, Addreessee.class, Circuit.class, DeptMunName.class,
        District.class, ExDept.class, ExamCentre.class, Gender.class, LocalMunName.class, OwnerBuilding.class,
        OwnerLand.class, PhasePED.class, Province.class, Region.class, RejectReason.class, Sector.class,
        Specialisation.class, SubPlace.class, Suburb.class, Title.class, TownCity.class, TownshipVillage.class,
        TypeDoE.class, Ward.class)) {
      try {
        Object item = type.newInstance();
        type.getMethod("setDescription",String.class).invoke(item,"Test "+type.getSimpleName());
        type.getMethod("setCode",String.class).invoke(item,"E2E");
        type.getMethod("setCreateDate",Date.class).invoke(item,now);
        if (item instanceof RejectReason) ((RejectReason)item).setDeleted(false);
        em.persist(item); lookups.put(type,item);
      } catch (Exception e) { throw new IllegalStateException("Cannot seed "+type,e); }
    }
    Map<String,Role> roles = new HashMap<>();
    for (String code : Arrays.asList("ROLE_ADMIN","ROLE_SPVS","ROLE_INV","ROLE_USER","ROLE_PARENT","ROLE_GUARDIAN","ROLE_STUDENT")) {
      Role role=new Role(); role.setCode(code); role.setDescription(code); role.setCreateDate(now);
      em.persist(role); roles.put(code,role);
    }
    User admin=user("admin","Admin","9001010000010","ROLE_ADMIN",roles,encoder,false);
    User supervisor=user("supervisor","Supervisor","9001010000020","ROLE_SPVS",roles,encoder,false);
    User investigator=user("investigator","Investigator","9001010000030","ROLE_INV",roles,encoder,false);
    User worker=user("worker","Worker","9001010000040",null,roles,encoder,false);
    user("reset-desktop","ResetDesktop","9001010000050",null,roles,encoder,false);
    user("reset-mobile","ResetMobile","9001010000060",null,roles,encoder,false);
    user("first-desktop","FirstDesktop","9001010000070",null,roles,encoder,true);
    user("first-mobile","FirstMobile","9001010000080",null,roles,encoder,true);
    User disabled=user("disabled","Disabled","9001010000330",null,roles,encoder,false); disabled.setEnabled(false);
    user("profile-desktop","ProfileDesktop","9001010000310",null,roles,encoder,false);
    user("profile-mobile","ProfileMobile","9001010000320",null,roles,encoder,false);
    // Deleted staff retain roles but must never win the lowest-workload assignment.
    User deletedSupervisor=user("deleted-supervisor","DeletedSupervisor","9001010000340","ROLE_SPVS",roles,encoder,false);
    deletedSupervisor.setDeleted(true);
    User deletedInvestigator=user("deleted-investigator","DeletedInvestigator","9001010000350","ROLE_INV",roles,encoder,false);
    deletedInvestigator.setDeleted(true);
    school("E2e Seed School","e2e-seed-school",ApprovalStatusEnum.APPROVED,admin,supervisor);
    Institution linked = school("Madiba Legacy School","e2e-legacy-madiba",null,null,null);
    linked.setGautengSchoolImport(officialImport(linked.getNatEmis(), linked.getOfficialInstitutionName()));
    linked.setSection(null); linked.setNoFeeSchoolEnum(null); linked.setUrbanRuralEnum(null); linked.setAddress(null);
    Institution unlinked = school("E2e Official Unlinked","e2e-legacy-unlinked",null,null,null);
    officialImport(unlinked.getNatEmis(), unlinked.getOfficialInstitutionName());
    Institution priorApproved = school("E2e Legacy Prior Approved","e2e-legacy-prior-approved",null,admin,supervisor);
    priorApproved.setApprovedBy(supervisor);
    school("E2e Unverified Unknown","e2e-unverified-unknown",null,worker,null);
    Institution mismatched = school("E2e Unverified Mismatch","e2e-unverified-mismatch",null,worker,null);
    mismatched.setGautengSchoolImport(officialImport("e2e-different-emis", mismatched.getOfficialInstitutionName()));
    Institution rejectedImport = school("E2e Rejected Import","e2e-rejected-import",ApprovalStatusEnum.REJECTED,null,supervisor);
    rejectedImport.setGautengSchoolImport(officialImport(rejectedImport.getNatEmis(), rejectedImport.getOfficialInstitutionName()));
    Institution pendingImport = school("E2e Pending Import","e2e-pending-import",ApprovalStatusEnum.PENDING_APPROVAL,null,supervisor);
    pendingImport.setGautengSchoolImport(officialImport(pendingImport.getNatEmis(), pendingImport.getOfficialInstitutionName()));
    Institution openReview = school("E2e Legacy Under Review","e2e-legacy-review",null,null,supervisor);
    openReview.setGautengSchoolImport(officialImport(openReview.getNatEmis(), openReview.getOfficialInstitutionName()));
    Task openTask = new Task(); openTask.setClassId(openReview.getId()); openTask.setClassName(Institution.class.getName());
    openTask.setDescription("Review legacy school"); openTask.setObjective("Review pending school");
    openTask.setUrl("#/dashboard/pages/school-approval?uuid="+openReview.getUuid()); openTask.setUser(supervisor);
    openTask.setCreatedByUser(admin); openTask.setCompleted(false); openTask.setDeleted(false);
    openTask.setCreateDate(now); openTask.setLastUpdateDate(now); openTask.setDeadline(new Date(now.getTime()+86400000L)); openTask.setImage("institution-reg.png"); em.persist(openTask);
    for (String project:Arrays.asList("desktop","mobile")) {
      // A legacy imported accredited record has no approval task or assigned supervisor.
      Institution imported = school("E2e Imported Editor "+project, "e2e-imported-editor-"+project, null,null,null);
      imported.setGautengSchoolImport(officialImport(imported.getNatEmis(), imported.getOfficialInstitutionName()));
      Institution pending=school("E2e Pending "+project,"e2e-pending-"+project,ApprovalStatusEnum.PENDING_APPROVAL,admin,supervisor);
      Task task=new Task(); task.setDescription("Approve registered school"); task.setObjective("Review test school");
      task.setUrl("#/dashboard/pages/school-approval?uuid="+pending.getUuid()); task.setUser(supervisor);
      task.setCreatedByUser(admin); task.setCompleted(false); task.setDeleted(false); task.setCreateDate(now);
      task.setLastUpdateDate(now); task.setDeadline(new Date(now.getTime()+86400000L)); task.setClassName(Institution.class.getName()); task.setClassId(pending.getId()); task.setImage("institution-reg.png"); em.persist(task);
      ReportedInstitutions report=new ReportedInstitutions(); report.setInstitutionName("E2e Report "+project);
      report.setKnownAs("Test School"); report.setRefNumber("E2E-"+project); report.setStatus(ReportedInstitutionsStatus.SUBMITTED);
      report.setReporterName("Synthetic"); report.setReporterSurname("Reporter"); report.setReporterEmail("reporter-"+project+"@example.invalid");
      report.setReporterCell("0710000000"); report.setAddressLine1("10 Test Road"); report.setAddressLine2("Test Campus");
      report.setTownCityLookup((TownCity)lookups.get(TownCity.class)); report.setPostCode("1234"); report.setAdditionalInfo("Synthetic report");
      report.setInvestigator(investigator); report.setCreateDate(now); report.setLastUpdateDate(now); report.setDeleted(false); em.persist(report);
      ReportedIncidents incident=new ReportedIncidents(); incident.setType("Synthetic incident "+project); incident.setRefNumber("INC-"+project);
      incident.setStatus(ReportedInstitutionsStatus.SUBMITTED); incident.setReporterName("Synthetic"); incident.setReporterSurname("Reporter");
      incident.setReporterEmail("incident-"+project+"@example.invalid"); incident.setReporterCellNumber("0710000000");
      incident.setLocation("Test Campus"); incident.setDescription("Synthetic incident"); incident.setDate("2026-01-01");
      incident.setTime("10:00"); incident.setInvestigator(investigator); incident.setCreateDate(now); incident.setLastUpdateDate(now); em.persist(incident);
      // Foreign ownership fixtures deliberately use a non-investigator account so that adding
      // these records never changes the real investigator role assignment / load balancer.
      ReportedInstitutions foreignReport=new ReportedInstitutions();
      foreignReport.setInstitutionName("Foreign report "+project); foreignReport.setRefNumber("FOREIGN-"+project);
      foreignReport.setKnownAs("Test School"); foreignReport.setStatus(ReportedInstitutionsStatus.SUBMITTED);
      foreignReport.setAddressLine1("10 Test Road"); foreignReport.setAddressLine2("Test Campus");
      foreignReport.setTownCityLookup((TownCity)lookups.get(TownCity.class)); foreignReport.setInvestigator(worker);
      foreignReport.setCreateDate(now); foreignReport.setLastUpdateDate(now); foreignReport.setDeleted(false); em.persist(foreignReport);
      ReportedIncidents foreignIncident=new ReportedIncidents();
      foreignIncident.setType("Foreign incident "+project); foreignIncident.setRefNumber("FOREIGN-INC-"+project);
      foreignIncident.setStatus(ReportedInstitutionsStatus.SUBMITTED); foreignIncident.setDate("2026-01-01");
      foreignIncident.setTime("10:00"); foreignIncident.setLocation("Test Campus"); foreignIncident.setDescription("Foreign ownership");
      foreignIncident.setInvestigator(worker); foreignIncident.setCreateDate(now); foreignIncident.setLastUpdateDate(now); em.persist(foreignIncident);
    }
    config("DISPLAY_DEFAULT_IMAGES","true"); config("DEFAULT_TASK_IMAGE","assets/images/institution.png");
    config("IMAGES_URL","assets/images/"); config("CONTACT_US","support@example.invalid");
    config("MAIL_USER","no-real-mail@example.invalid"); config("MAIL_PASS","synthetic-only");
    config("DATA_PRIVACY_URL","/#/");
  }
  private GautengSchoolImport officialImport(String natEmis,String name) {
    GautengSchoolImport source = new GautengSchoolImport();
    source.setNatEmis(natEmis); source.setOfficialInstitutionName(name); source.setStatus("OPEN");
    source.setProvince("Gauteng"); source.setCreateDate(now); em.persist(source); return source;
  }
  private Institution school(String name,String uuid,ApprovalStatusEnum status,User admin,User supervisor) {
    Institution inst=new Institution(); inst.setOfficialInstitutionName(name); inst.setUuid(uuid); inst.setNatEmis(uuid);
    inst.setDataYear("2026"); inst.setApprovalStatus(status); inst.setInstStatusEnum(InstStatusEnum.OPEN);
    inst.setCreatorUser(admin); inst.setSupervisor(supervisor); inst.setCreateDate(now); inst.setLastUpdateDate(now); inst.setDeleted(false);
    inst.setRegistrationDate(now); inst.setTelNum("0110000000"); inst.setSection(SectionEnum.SECTION_21);
    inst.setNoFeeSchoolEnum(NoFeeSchoolEnum.NO); inst.setUrbanRuralEnum(UrbanRuralEnum.URBAN);
    for (java.lang.reflect.Method method:Institution.class.getMethods()) {
      if (method.getName().startsWith("set") && method.getParameterCount()==1 && lookups.containsKey(method.getParameterTypes()[0])) {
        try { method.invoke(inst,lookups.get(method.getParameterTypes()[0])); } catch(Exception e) {throw new IllegalStateException(e);}
      }
    }
    Address address=new Address(); address.setAddressLine1("10 Test Road"); address.setAddressLine2("Test Campus"); address.setPostCode("1234"); address.setCreateDate(now); em.persist(address); inst.setAddress(address);
    LearnersAndEducators counts=new LearnersAndEducators(); counts.setLearners(100); counts.setEducators(10); counts.setYear(2026); counts.setCreateDate(now); em.persist(counts); inst.setLearnersAndEducators(counts);
    em.persist(inst); return inst;
  }
  private void config(String code,String description) {
    AppConfig config=new AppConfig(); config.setCode(code); config.setDescription(description); config.setCreateDate(now); em.persist(config);
  }
  private User user(String alias,String surname,String rsaId,String extra,Map<String,Role> roles,PasswordEncoder encoder,boolean first) {
    User user=new User(); user.setUsername(alias+"@example.invalid"); user.setEmail(alias+"@example.invalid");
    user.setName("E2E"); user.setSurname(surname); user.setRsaId(rsaId); user.setDob(new Date(631152000000L));
    user.setCellNumber("0710000000"); user.setTitle((Title)lookups.get(Title.class)); user.setGender((Gender)lookups.get(Gender.class));
    user.setPassword(encoder.encode("E2ePassword123@")); user.setEnabled(true); user.setStatus(UsersStatusEnum.ACTIVE);
    user.setDeleted(false); user.setCreateDate(now); user.setChangePassword(first); em.persist(user);
    for(String code:extra==null?Arrays.asList("ROLE_USER"):Arrays.asList("ROLE_USER",extra)) {
      UserRole ur=new UserRole(); ur.setUser(user); ur.setRole(roles.get(code)); ur.setCreateDate(now); em.persist(ur);
    }
    return user;
  }
}

@RestController
@Profile("e2e")
class E2eReady {
  @Value("${SV_E2E_RUN_ID}") private String run;
  private volatile boolean ready;
  void markReady() { ready = true; }
  @GetMapping("/api/schools-verify/e2e-ready")
  public Map<String,Object> status() {
    Map<String,Object> result = new HashMap<>();
    result.put("ready", ready);
    result.put("runId", run);
    result.put("database", "school_verify_e2e");
    return result;
  }
}
