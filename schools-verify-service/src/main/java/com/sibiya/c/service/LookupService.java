package com.sibiya.c.service;

import com.sibiya.c.model.common.IDataEntity;
import com.sibiya.c.model.dto.DropDown;
import com.sibiya.c.model.dto.LookupDataResponse;
import com.sibiya.c.model.dto.MessageResponse;
import com.sibiya.c.model.dto.SaveLookupDataRequest;
import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.Collections;
import org.springframework.http.HttpStatus;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.web.server.ResponseStatusException;
import java.util.Date;
import java.util.List;
import java.util.Objects;
import javax.persistence.EntityManager;
import javax.persistence.PersistenceContext;
import javax.persistence.TypedQuery;
import javax.transaction.Transactional;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@AllArgsConstructor
public class LookupService {

  @PersistenceContext private EntityManager entityManager;
  // Read-only dropdown values used by the authenticated registration/profile forms.
  private static final Set<String> SAFE_DROPDOWNS = Collections.unmodifiableSet(
      new HashSet<>(Arrays.asList("AddrInit", "Addreessee", "Circuit", "DeptMunName",
          "District", "ExDept", "ExamCentre", "Gender", "LocalMunName", "OwnerBuilding",
          "OwnerLand", "PhasePED", "Province", "Region", "Sector", "Specialisation",
          "SubPlace", "Suburb", "Title", "TownCity", "TownshipVillage", "TypeDoE", "Ward")));
  private static final Set<String> MANAGED_LOOKUPS;
  static {
    Set<String> names = new HashSet<>(SAFE_DROPDOWNS);
    names.add("AppConfig");
    names.add("RejectReason");
    MANAGED_LOOKUPS = Collections.unmodifiableSet(names);
  }

  public boolean isSafeDropdown(String name) {
    return SAFE_DROPDOWNS.contains(name);
  }

  private void requireKnownLookup(String name) {
    if (!MANAGED_LOOKUPS.contains(name)) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown lookup type");
    }
  }

  public List<DropDown> getDropDownByEntityName(String entityName, String selectedValue) {
    requireKnownLookup(entityName);
    try {
      // Fully-qualified class name
      String basePackage = "com.sibiya.c.model.lookups.";
      Class<?> entityClass = Class.forName(basePackage + entityName);

      // Check if it implements IDataEntity
      if (!IDataEntity.class.isAssignableFrom(entityClass)) {
        throw new IllegalArgumentException("Entity does not implement IDataEntity");
      }

      String queryStr = "SELECT e FROM " + entityName + " e"
          + ("RejectReason".equals(entityName) ? " WHERE e.deleted = false" : "");
      TypedQuery<?> query = entityManager.createQuery(queryStr, entityClass);
      List<?> resultList = query.getResultList();

      List<DropDown> dropdowns = new ArrayList<>();

      for (Object obj : resultList) {
        Method getId = entityClass.getMethod("getId");
        Method getDesc = entityClass.getMethod("getDescription");

        Long id = (Long) getId.invoke(obj);
        String desc = (String) getDesc.invoke(obj);

        // Guard: description can be null in DB; use empty string for display
        // and Objects.equals for null-safe selected-value comparison
        String safeDesc = desc != null ? desc : "";
        dropdowns.add(new DropDown(id, safeDesc, Objects.equals(safeDesc, selectedValue)));
      }

      return dropdowns;

    } catch (ClassNotFoundException e) {
      throw new RuntimeException("Entity class not found: " + entityName, e);
    } catch (Exception e) {
      throw new RuntimeException("Failed to create dropdowns from entity: " + entityName, e);
    }
  }

  public List<LookupDataResponse> getLookupData(String entityName) {
    requireKnownLookup(entityName);
    try {
      // Fully-qualified class name
      String basePackage = "com.sibiya.c.model.lookups.";
      Class<?> entityClass = Class.forName(basePackage + entityName);

      // Check if it implements IDataEntity
      if (!IDataEntity.class.isAssignableFrom(entityClass)) {
        throw new IllegalArgumentException("Entity does not implement IDataEntity");
      }

      String queryStr = "SELECT e FROM " + entityName + " e"
          + ("RejectReason".equals(entityName) ? " WHERE e.deleted = false" : "");
      TypedQuery<?> query = entityManager.createQuery(queryStr, entityClass);
      List<?> resultList = query.getResultList();

      List<LookupDataResponse> list = new ArrayList<>();

      for (Object obj : resultList) {
        Method getId = entityClass.getMethod("getId");
        Method getDesc = entityClass.getMethod("getDescription");
        Method getCode = entityClass.getMethod("getCode");
        Method getCreateDate = entityClass.getMethod("getCreateDate");
        Method getCastUpdateDate = entityClass.getMethod("getLastUpdateDate");

        Long id = (Long) getId.invoke(obj);
        String desc = (String) getDesc.invoke(obj);
        String code = (String) getCode.invoke(obj);
        Date createDate = (Date) getCreateDate.invoke(obj);
        Date lastUpdateDate = (Date) getCastUpdateDate.invoke(obj);

        LookupDataResponse dataResponse =
            LookupDataResponse.builder()
                .id(id)
                .description(desc != null ? desc : "")
                .code(code != null ? code : "")
                .createDate(createDate)
                .lastUpdateDate(lastUpdateDate)
                .build();

        list.add(dataResponse);
      }

      return list;

    } catch (ClassNotFoundException e) {
      throw new RuntimeException("Entity class not found: " + entityName, e);
    } catch (Exception e) {
      throw new RuntimeException("Failed to create lookups from entity: " + entityName, e);
    }
  }

  @Transactional
  @CacheEvict(value = "reject_reason", allEntries = true)
  public ResponseEntity<?> deleteLookupData(String entityName, Long id) {
    requireKnownLookup(entityName);
    if (id == null || id <= 0) return ResponseEntity.badRequest().body("Invalid lookup ID");
    try {
      // Fully-qualified class name
      String basePackage = "com.sibiya.c.model.lookups.";
      Class<?> entityClass = Class.forName(basePackage + entityName);

      // Check if it implements IDataEntity
      if (!IDataEntity.class.isAssignableFrom(entityClass)) {
        throw new IllegalArgumentException("Entity does not implement IDataEntity");
      }

      // Find the entity by ID
      Object entity = entityManager.find(entityClass, id);
      if (entity == null) {
        return ResponseEntity.status(404).body("Entity not found with ID: " + id);
      }

      // TODO update the entity to mark it as deleted instead of removing it
      // Remove the entity
      entityManager.remove(entity);
      return ResponseEntity.ok(
          MessageResponse.builder().success(true).message("Entity deleted successfully").build());

    } catch (Exception e) {
      return ResponseEntity.badRequest()
          .body(
              MessageResponse.builder()
                  .success(false)
                  .message("Failed to delete entity: " + entityName + ", " + e.getMessage())
                  .build());
    }
  }

  @Transactional
  @CacheEvict(value = "reject_reason", allEntries = true)
  public ResponseEntity<?> saveLookupData(SaveLookupDataRequest request) {
    requireKnownLookup(request.getEntityName());
    if (request.getData() == null || request.getData().getDescription() == null
        || request.getData().getDescription().trim().isEmpty() || request.getData().getCode() == null
        || request.getData().getCode().trim().isEmpty()) {
      return ResponseEntity.badRequest().body(MessageResponse.builder().success(false)
          .message("Description and code are required").build());
    }
    try {
      // TODO check if the lookup data already exists

      // Fully-qualified class name
      String basePackage = "com.sibiya.c.model.lookups.";
      Class<?> entityClass = Class.forName(basePackage + request.getEntityName());

      // Check if it implements IDataEntity
      if (!IDataEntity.class.isAssignableFrom(entityClass)) {
        throw new IllegalArgumentException("Entity does not implement IDataEntity");
      }

      Object entity;
      if (request.getData().getId() != null) {
        // Find the entity by ID
        entity = entityManager.find(entityClass, request.getData().getId());
        if (entity == null) {
          return ResponseEntity.status(404)
              .body("Entity not found with ID: " + request.getData().getId());
        }
      } else {
        // Create a new instance of the entity
        entity = entityClass.getDeclaredConstructor().newInstance();
      }

      // Set the fields using reflection
      Method setDescription = entityClass.getMethod("setDescription", String.class);
      Method setCode = entityClass.getMethod("setCode", String.class);

      Method setLastUpdateDate = entityClass.getMethod("setLastUpdateDate", Date.class);

      setDescription.invoke(entity, request.getData().getDescription());
      setCode.invoke(entity, request.getData().getCode());

      if (request.getData().getId() == null) {
        Method setCreateDate = entityClass.getMethod("setCreateDate", Date.class);
        setCreateDate.invoke(entity, new Date());
        setLastUpdateDate.invoke(entity, new Date());
        entityManager.persist(entity); // Save new entity
      } else {
        setLastUpdateDate.invoke(entity, new Date());
        entityManager.merge(entity); // Update existing entity
      }

      return ResponseEntity.ok(
          MessageResponse.builder().success(true).message("Entity saved successfully").build());

    } catch (Exception e) {
      log.error("Error saving entity: {}", e.getMessage(), e);
      return ResponseEntity.badRequest()
          .body(
              MessageResponse.builder()
                  .success(false)
                  .message(
                      "Failed to save entity: " + request.getEntityName() + ", " + e.getMessage())
                  .build());
    }
  }
}
