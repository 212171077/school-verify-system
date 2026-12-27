import { ChangeDetectorRef, Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { SchoolsVerifyService } from 'src/app/services/schools-verify.service';
import type { DashboardStatistics } from 'src/app/model';

@Component({
    standalone: false,
    templateUrl: './dashboard.component.html',
    styleUrls: ['../../../assets/demo/badges.scss'],
    styles: [`
        @media screen and (max-width: 960px) {
            :host ::ng-deep .fc-header-toolbar {
                display: flex;
                flex-wrap: wrap;

                .fc-dayGridMonth-button {
                    margin-top: 1rem;
                }
                .fc-timeGridWeek-button{
                    margin-top: 1rem;
                }
                .fc-timeGridDay-button{
                    margin-top: 1rem;
                }
            }
        }
    `]
})
export class DashboardDemoComponent implements OnInit {

    data: any;
    incidentsChartData: any;
    schoolsChartData: any;
    tasksChartData: any;
    options: any;
    platformId = inject(PLATFORM_ID);

    dashboardStats: DashboardStatistics = {};
    isLoading: boolean = true;
    errorMessage: string = '';

    constructor(
        private cd: ChangeDetectorRef,
        private schoolsVerifyService: SchoolsVerifyService
    ) { }


    ngOnInit() {
        this.loadDashboardStatistics();
    }

    loadDashboardStatistics(): void {
        this.schoolsVerifyService.getDashboardStatistics().subscribe(
            (stats: DashboardStatistics) => {
                this.dashboardStats = stats;
                this.initCharts();
                this.isLoading = false;
                this.cd.markForCheck();
            },
            (error: any) => {
                console.error('Failed to load dashboard statistics:', error);
                this.errorMessage = 'Failed to load dashboard data. Please try again.';
                this.isLoading = false;
                this.cd.markForCheck();
            }
        );
    }

    initCharts() {
        if (isPlatformBrowser(this.platformId)) {
            const textColor = "#85929e";

            // Initialize incidents chart with data from backend
            if (this.dashboardStats.incidentsChartData) {
                this.incidentsChartData = {
                    labels: this.dashboardStats.incidentsChartData.labels || [],
                    datasets: [
                        {
                            data: this.dashboardStats.incidentsChartData.data || [],
                            backgroundColor: this.dashboardStats.incidentsChartData.backgroundColor || ["#d7bde2", "#f5b7b1", "#0b5345"],
                            hoverBackgroundColor: this.dashboardStats.incidentsChartData.hoverBackgroundColor || ["#ebdef0", "#fadbd8", "#d5f5e3"]
                        }
                    ]
                };
            }

            // Initialize schools chart with data from backend
            if (this.dashboardStats.schoolsChartData) {
                this.schoolsChartData = {
                    labels: this.dashboardStats.schoolsChartData.labels || [],
                    datasets: [
                        {
                            data: this.dashboardStats.schoolsChartData.data || [],
                            backgroundColor: this.dashboardStats.schoolsChartData.backgroundColor || ["#d7bde2", "#f5b7b1", "#0b5345"],
                            hoverBackgroundColor: this.dashboardStats.schoolsChartData.hoverBackgroundColor || ["#ebdef0", "#fadbd8", "#d5f5e3"]
                        }
                    ]
                };
            }

            // Initialize tasks chart with data from backend
            if (this.dashboardStats.tasksChartData) {
                this.tasksChartData = {
                    labels: this.dashboardStats.tasksChartData.labels || [],
                    datasets: [
                        {
                            data: this.dashboardStats.tasksChartData.data || [],
                            backgroundColor: this.dashboardStats.tasksChartData.backgroundColor || ["#d7bde2", "#f5b7b1", "#0b5345"],
                            hoverBackgroundColor: this.dashboardStats.tasksChartData.hoverBackgroundColor || ["#ebdef0", "#fadbd8", "#d5f5e3"]
                        }
                    ]
                };
            }

            this.options = {
                cutout: '60%',
                plugins: {
                    legend: {
                        labels: {
                            color: textColor
                        }
                    }
                }
            };
            this.cd.markForCheck()
        }
    }
}
