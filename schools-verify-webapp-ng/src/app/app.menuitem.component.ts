import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { IsActiveMatchOptions, NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { AppMainComponent } from './app.main.component';

interface NavigationItem {
    label: string;
    icon?: string;
    routerLink?: any[];
    url?: string;
    target?: string;
    items?: NavigationItem[];
    visible?: boolean;
    disabled?: boolean;
    preventExact?: boolean;
    command?: (event: {originalEvent: Event; item: NavigationItem}) => void;
}

@Component({
    standalone: false,
    selector: '[app-menuitem]',
    template: `
        <ng-container *ngIf="item.visible !== false">
            <ng-container *ngIf="root && item.items?.length; else navigationItem">
                <div class="sv-nav-section">{{item.label}}</div>
                <ul class="sv-nav-group">
                    <li app-menuitem *ngFor="let child of item.items; let i = index"
                        [item]="child" [index]="i" [parentKey]="key"></li>
                </ul>
            </ng-container>
            <ng-template #navigationItem>
                <ng-container *ngIf="item.items?.length; else leaf">
                    <button type="button" class="sv-nav-link sv-nav-toggle"
                            [class.sv-nav-parent-active]="containsActiveRoute(item)"
                            [attr.aria-expanded]="active" [disabled]="item.disabled"
                            [attr.aria-controls]="'sv-nav-group-' + key" (click)="toggle()">
                        <i [ngClass]="navigationIcon(item)" class="sv-nav-icon" aria-hidden="true"></i>
                        <span>{{item.label}}</span>
                        <i class="pi pi-chevron-down sv-nav-chevron" aria-hidden="true"></i>
                    </button>
                    <ul *ngIf="active" class="sv-nav-group sv-nav-nested" [id]="'sv-nav-group-' + key">
                        <li app-menuitem *ngFor="let child of item.items; let i = index"
                            [item]="child" [index]="i" [parentKey]="key"></li>
                    </ul>
                </ng-container>
                <ng-template #leaf>
                    <a *ngIf="item.routerLink; else external" class="sv-nav-link"
                       [routerLink]="item.disabled ? null : item.routerLink"
                       [class.active-menuitem-routerlink]="containsActiveRoute(item)"
                       [attr.aria-current]="containsActiveRoute(item) ? 'page' : null"
                       [attr.aria-disabled]="item.disabled ? 'true' : null" (click)="select($event)">
                        <i [ngClass]="navigationIcon(item)" class="sv-nav-icon" aria-hidden="true"></i>
                        <span>{{item.label}}</span>
                    </a>
                    <ng-template #external>
                        <a *ngIf="item.url || item.command" class="sv-nav-link"
                           [attr.href]="item.disabled ? null : item.url" [attr.target]="item.target"
                           [attr.aria-disabled]="item.disabled ? 'true' : null" (click)="select($event)">
                            <i [ngClass]="navigationIcon(item)" class="sv-nav-icon" aria-hidden="true"></i>
                            <span>{{item.label}}</span>
                        </a>
                    </ng-template>
                </ng-template>
            </ng-template>
        </ng-container>
    `,
    host: { '[class.sv-nav-root]': 'root' }
})
export class AppMenuitemComponent implements OnInit, OnDestroy {
    @Input() item: NavigationItem;
    @Input() index: number;
    @Input() root = false;
    @Input() parentKey: string;
    active = false;
    key: string;
    private navigationSubscription: Subscription;

    constructor(public appMain: AppMainComponent, public router: Router) {}

    ngOnInit(): void {
        this.key = this.parentKey ? this.parentKey + '-' + this.index : String(this.index);
        this.active = this.containsActiveRoute(this.item);
        this.navigationSubscription = this.router.events.pipe(filter(event => event instanceof NavigationEnd))
            .subscribe(() => {
                if (this.containsActiveRoute(this.item)) this.active = true;
            });
    }

    containsActiveRoute(item: NavigationItem): boolean {
        if (item.routerLink?.length) {
            const options: IsActiveMatchOptions = {
                paths: item.preventExact ? 'subset' : 'exact',
                queryParams: 'ignored', matrixParams: 'ignored', fragment: 'ignored'
            };
            if (this.router.isActive(this.router.createUrlTree(item.routerLink), options)) return true;
        }
        return !!item.items?.some(child => this.containsActiveRoute(child));
    }

    navigationIcon(item: NavigationItem): string {
        const route = Array.isArray(item.routerLink) ? item.routerLink.join('/') : '';
        if (route === '/dashboard') return 'pi pi-home';
        if (route.endsWith('/my-profile')) return 'pi pi-user';
        if (route.endsWith('/add-school')) return 'pi pi-plus-circle';
        if (route.endsWith('/all-schools')) return 'pi pi-building';
        if (route.endsWith('/user-management')) return 'pi pi-users';
        if (route.includes('/lookups/')) return 'pi pi-sliders-h';
        if (item.label?.toLowerCase() === 'lookups') return 'pi pi-list';
        if (route.endsWith('/my-reported-schools') || route.endsWith('/all-reported-schools')) return 'pi pi-flag';
        if (route.endsWith('/my-incidents') || route.endsWith('/all-reported-incidents')) return 'pi pi-exclamation-triangle';
        return item.icon || 'pi pi-circle';
    }

    toggle(): void { this.active = !this.active; }

    select(event: Event): void {
        if (this.item.disabled) {
            event.preventDefault();
            return;
        }
        this.item.command?.({ originalEvent: event, item: this.item });
        const fromDrawer = this.appMain.staticMenuMobileActive;
        this.appMain.hideOverlayMenu();
        if (fromDrawer) {
            requestAnimationFrame(() => document.getElementById('sv-main-content')?.focus());
        }
    }

    ngOnDestroy(): void {
        this.navigationSubscription?.unsubscribe();
    }
}
