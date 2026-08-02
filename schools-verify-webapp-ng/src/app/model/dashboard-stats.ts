import { DashboardChartData } from './dashboard-chart-data';

export class DashboardStatistics {
  totalSchools?: number;
  totalLearners?: number;
  totalEducators?: number;
  totalOpenSchools?: number;
  totalReportedIncidents?: number;
  totalReportedSchools?: number;
  totalOpenTasks?: number;
  incidentsChartData?: DashboardChartData;
  schoolsChartData?: DashboardChartData;
  tasksChartData?: DashboardChartData;
  success?: boolean;
  errorMessage?: string;
}

