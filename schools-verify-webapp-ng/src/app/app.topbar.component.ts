import { Component, OnDestroy, OnInit } from '@angular/core';
import { AppMainComponent } from './app.main.component';
import { SchoolsVerifyService } from './services/schools-verify.service';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
    standalone: false,
    selector: 'app-topbar',
    templateUrl: './app.topbar.component.html'
})
export class AppTopBarComponent implements OnInit, OnDestroy {
    tasks: any[] = [];
    totalTasks = 0;
    user: any;
    tasksLoading = true;
    tasksFailed = false;
    private subscriptions = new Subscription();

    constructor(public appMain: AppMainComponent, private schoolsVerifyService: SchoolsVerifyService,
        private router: Router) {}

    ngOnInit(): void {
        this.loadUser();
        this.subscriptions.add(this.schoolsVerifyService.userUpdated$.subscribe(() => this.loadUser()));
        this.subscriptions.add(this.schoolsVerifyService.startPollingTasks().subscribe({
            next: (response) => {
                this.tasks = Array.isArray(response) ? response : [];
                this.totalTasks = this.tasks.length;
                this.tasksLoading = false;
                this.tasksFailed = false;
            },
            error: () => {
                this.tasksLoading = false;
                this.tasksFailed = true;
            }
        }));
    }

    get displayName(): string {
        return [this.user?.name, this.user?.surname].filter(Boolean).join(' ') || 'My account';
    }

    get displayRole(): string {
        const role = this.user?.mainRole;
        const labels: Record<string, string> = {
            ROLE_ADMIN: 'Administrator', ROLE_SPVS: 'Supervisor', ROLE_INV: 'Investigator',
            ROLE_USER: 'User', ROLE_PARENT: 'Parent', ROLE_GUARDIAN: 'Guardian', ROLE_STUDENT: 'Student'
        };
        return labels[role] || role || 'School Verify';
    }

    get initials(): string {
        return [this.user?.name, this.user?.surname].filter(Boolean)
            .map(value => String(value).trim().charAt(0).toUpperCase()).join('') || 'SV';
    }

    loadUser(): void {
        this.subscriptions.add(this.schoolsVerifyService
            .userGenericGet('/find_user_details_by_id/' + this.schoolsVerifyService.getUserId())
            .subscribe({
                next: response => this.user = response,
                error: error => {
                    if (error.status === 401) {
                        this.schoolsVerifyService.logOut();
                        this.router.navigate(['/login']);
                    } else if (error.status === 402 || error.status === 403) {
                        this.router.navigate(['/access']);
                    } else {
                        this.router.navigate(['/error']);
                    }
                }
            }));
    }

    logOut(): void {
        this.schoolsVerifyService.logOut();
        this.appMain.hideOverlayMenu();
        this.router.navigate(['/']);
    }

    ngOnDestroy(): void {
        this.subscriptions.unsubscribe();
    }
}
