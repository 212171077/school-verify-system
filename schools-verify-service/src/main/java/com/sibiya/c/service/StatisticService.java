package com.sibiya.c.service;

import com.sibiya.c.exeption.ShoolsVerifyException;
import com.sibiya.c.model.dto.MonthlyStatsResponse;
import com.sibiya.c.model.dto.StatisticCountResponse;
import com.sibiya.c.model.dto.StatisticRequest;
import com.sibiya.c.model.entities.Statistic;
import com.sibiya.c.repository.entities.StatisticRepository;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;

@Service
public class StatisticService {
  private final StatisticRepository repository;

  @Autowired
  public StatisticService(StatisticRepository repository) {
    this.repository = repository;
  }

  @CacheEvict(value = "statistics", allEntries = true)
  public void saveStatistic(Statistic statistic) {
    if (statistic.getId() == null) {
      statistic.setCreateDate(new Date());
    }
    repository.save(statistic);
  }

  @CacheEvict(value = "statistics", allEntries = true)
  public void saveStatistic(StatisticRequest request) {
    Statistic statistic = new Statistic();

    statistic.setEchoRef(request.getEchoRef());
    statistic.setDescription(request.getDescription());
    statistic.setChannel(request.getChannel());
    statistic.setTitle(request.getTitle());
    statistic.setDeleted(false);
    saveStatistic(statistic);
  }

  public List<StatisticCountResponse> countByTitleForDay(String date) throws ShoolsVerifyException {
    try {
      return repository.countByTitleForDay(
          new SimpleDateFormat("dd-MM-yyyy", Locale.ENGLISH).parse(date));
    } catch (ParseException e) {
      throw new ShoolsVerifyException(e.getMessage());
    }
  }

  public List<StatisticCountResponse> countByTitleForMonth(int month) {
    return repository.countByTitleForMonth(month);
  }

  public List<StatisticCountResponse> countByTitleForYear(int year) {
    return repository.countByTitleForYear(year);
  }

  public List<MonthlyStatsResponse> getMonthlyDataForYear(int year) {
    return repository.getMonthlyDataForYear(year);
  }
}
