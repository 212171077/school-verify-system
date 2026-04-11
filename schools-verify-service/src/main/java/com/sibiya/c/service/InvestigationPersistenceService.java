package com.sibiya.c.service;

import com.sibiya.c.model.entities.Investigation;
import com.sibiya.c.repository.entities.InvestigationRepository;
import java.util.Date;
import java.util.List;
import lombok.AllArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

/**
 * Owns all persistence and cache management for {@link Investigation} entities.
 *
 * <p>Extracted from {@link InvestigationService} to avoid a Spring AOP self-invocation problem:
 * when {@code InvestigationService} called {@code this.saveInvestigation(Investigation)}, the call
 * bypassed the Spring proxy, so {@code @CacheEvict} was silently never applied. By moving
 * persistence here, every call from {@code InvestigationService} goes through an external bean
 * reference, which routes through the proxy and triggers AOP advice (including cache eviction)
 * correctly.
 */
@Service
@AllArgsConstructor
public class InvestigationPersistenceService {

  private final InvestigationRepository repository;

  /**
   * Persists a new or updated {@link Investigation} and evicts the investigations cache so the next
   * read fetches fresh data.
   */
  @CacheEvict(value = "investigations", allEntries = true)
  public void save(Investigation investigation) {
    if (investigation.getId() == null) {
      investigation.setCreateDate(new Date());
    } else {
      investigation.setLastUpdateDate(new Date());
    }
    repository.save(investigation);
  }

  /** Soft-deletes an investigation and evicts the investigations cache. */
  @CacheEvict(value = "investigations", allEntries = true)
  public void delete(Investigation investigation) {
    investigation.setDeleted(true);
    repository.save(investigation);
  }

  /** Returns all investigations, cached until a write operation evicts the entry. */
  @Cacheable("investigations")
  public List<Investigation> findAll() {
    return repository.findAll();
  }

  /** Finds a non-deleted investigation by ID. */
  public Investigation findById(Long id) {
    return repository.findByIdAndDeleted(id, false);
  }
}

