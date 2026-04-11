package com.sibiya.c.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class DashboardChartData {
  private List<String> labels;
  private List<Long> data;
  private List<String> backgroundColor;
  private List<String> hoverBackgroundColor;
}

