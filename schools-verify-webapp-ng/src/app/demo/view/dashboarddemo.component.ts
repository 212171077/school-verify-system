import { Component, OnInit } from '@angular/core';
import { finalize } from 'rxjs';
import { AppMainComponent } from '../../app.main.component';
import { SchoolsVerifyService } from 'src/app/services/schools-verify.service';
import type { DashboardChartData, DashboardStatistics } from 'src/app/model';

interface DashboardSegment {
    label: string;
    value: number;
    color: string;
    percent: number;
}

interface DashboardBreakdown {
    segments: DashboardSegment[];
    hasData: boolean;
    total: number;
}

interface NavigationItem {
    routerLink?: string[];
    items?: NavigationItem[];
}

@Component({
    standalone: false,
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.scss']
})
export class DashboardDemoComponent implements OnInit {
    dashboardStats: DashboardStatistics = {};
    isLoading = true;
    errorMessage = '';
    incidentBreakdown: DashboardBreakdown = this.emptyBreakdown();
    schoolBreakdown: DashboardBreakdown = this.emptyBreakdown();
    taskBreakdown: DashboardBreakdown = this.emptyBreakdown();
    incidentRoute: string | null = null;
    schoolRoute: string | null = null;

    constructor(
        private schoolsVerifyService: SchoolsVerifyService,
        public appMain: AppMainComponent
    ) { }

    ngOnInit(): void {
        // Use the same server-provided navigation as the sidebar. Do not expose
        // investigation shortcuts to accounts that have not been assigned them.
        this.incidentRoute = this.allowedRoute([
            '/dashboard/pages/my-incidents',
            '/dashboard/pages/all-reported-incidents'
        ]);
        this.schoolRoute = this.allowedRoute([
            '/dashboard/pages/my-reported-schools',
            '/dashboard/pages/all-reported-schools'
        ]);
        this.loadDashboardStatistics();
    }

    loadDashboardStatistics(): void {
        this.isLoading = true;
        this.errorMessage = '';
        this.schoolsVerifyService.getDashboardStatistics().pipe(
            finalize(() => this.isLoading = false)
        ).subscribe({
            next: stats => {
                // The API can return success:false with HTTP 200. Do not
                // present invented zero totals for a failed request.
                if (!stats.success) {
                    this.errorMessage = 'Failed to load dashboard data. Please try again.';
                    return;
                }
                this.dashboardStats = stats;
                this.incidentBreakdown = this.breakdown(stats.incidentsChartData);
                this.schoolBreakdown = this.breakdown(stats.schoolsChartData);
                this.taskBreakdown = this.breakdown(stats.tasksChartData);
            },
            error: () => {
                this.errorMessage = 'Failed to load dashboard data. Please try again.';
            }
        });
    }

    private emptyBreakdown(): DashboardBreakdown {
        return { segments: [], total: 0, hasData: false };
    }

    private breakdown(chart?: DashboardChartData): DashboardBreakdown {
        if (!chart?.labels?.length || chart.labels.length !== chart.data?.length) {
            return this.emptyBreakdown();
        }

        const values = chart.data;
        if (!values.every(value => Number.isFinite(value) && value >= 0)) {
            return this.emptyBreakdown();
        }

        const total = values.reduce((sum, value) => sum + value, 0);
        return {
            hasData: true,
            total,
            segments: chart.labels.map((label, index) => ({
                label,
                value: values[index],
                color: this.statusColor(label),
                percent: total ? values[index] / total * 100 : 0
            }))
        };
    }

    private statusColor(label: string): string {
        const key = label.toLowerCase().trim();
        if (['open', 'pending'].includes(key)) {
            return '#B86A16';
        }
        if (['closed', 'completed', 'resolved'].includes(key)) {
            return '#188469';
        }
        if (['in progress', 'in-progress'].includes(key)) {
            return '#086DA5';
        }
        return '#64748B';
    }

    private allowedRoute(candidates: string[]): string | null {
        try {
            const items: NavigationItem[] = JSON.parse(sessionStorage.getItem('userMenus') || '[]');
            const routes = new Set<string>();
            const walk = (list: NavigationItem[]) => {
                for (const item of list) {
                    if (Array.isArray(item.routerLink) && item.routerLink.length) {
                        routes.add(item.routerLink.join('/'));
                    }
                    if (Array.isArray(item.items)) {
                        walk(item.items);
                    }
                }
            };
            if (Array.isArray(items)) {
                walk(items);
            }
            return candidates.find(candidate => routes.has(candidate)) ?? null;
        } catch {
            return null;
        }
    }
}
