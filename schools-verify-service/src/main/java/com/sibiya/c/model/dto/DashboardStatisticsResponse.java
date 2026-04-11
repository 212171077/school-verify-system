package com.sibiya.c.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class DashboardStatisticsResponse {
  private long totalSchools;
  private long totalLearners;
  private long totalEducators;
  private long totalOpenSchools;
  private long totalReportedIncidents;
  private long totalReportedSchools;
  private long totalOpenTasks;
  private DashboardChartData incidentsChartData;
  private DashboardChartData schoolsChartData;
  private DashboardChartData tasksChartData;
  private boolean success;
  private String errorMessage;
}

