import { Component, OnInit } from '@angular/core';
import { AppMainComponent } from './app.main.component';

@Component({
    standalone: false,
    selector: 'app-menu',
    templateUrl: './app.menu.component.html'
})
export class AppMenuComponent implements OnInit {
    model: any[] = [];

    constructor(public appMain: AppMainComponent) {}

    ngOnInit(): void {
        const menuOptions = sessionStorage.getItem('userMenus');
        if (!menuOptions) return;
        try {
            const parsed = JSON.parse(menuOptions);
            this.model = Array.isArray(parsed) ? this.groupForWorkspace(parsed) : [];
        } catch {
            this.model = [];
        }
    }

    private groupForWorkspace(groups: any[]): any[] {
        const workspace: any[] = [];
        const schools: any[] = [];
        const reports: any[] = [];
        const administration: any[] = [];
        const other: any[] = [];
        for (const group of groups) {
            if (!Array.isArray(group.items)) { other.push(group); continue; }
            const remaining: any[] = [];
            for (const item of group.items) {
                const route = Array.isArray(item.routerLink) ? item.routerLink.join('/') : '';
                if (route === '/dashboard' || route.endsWith('/my-profile')) {
                    workspace.push(item);
                } else if (route.endsWith('/add-school') || route.endsWith('/all-schools')) {
                    schools.push(item);
                } else if (['/my-reported-schools', '/all-reported-schools', '/my-incidents', '/all-reported-incidents'].some(suffix => route.endsWith(suffix))) {
                    reports.push(item);
                } else if (route.endsWith('/user-management') || item.label?.toLowerCase() === 'lookups') {
                    administration.push(item);
                } else {
                    remaining.push(item);
                }
            }
            if (remaining.length) other.push({ ...group, items: remaining });
        }
        // Only regroup links actually supplied by the authenticated server; never introduce new routes.
        return [
            { label: 'Overview', items: workspace },
            { label: 'Schools', items: schools },
            { label: 'Reports & investigations', items: reports },
            { label: 'Administration', items: administration },
            ...other
        ].filter(group => !Array.isArray(group.items) || group.items.length > 0);
    }
}
