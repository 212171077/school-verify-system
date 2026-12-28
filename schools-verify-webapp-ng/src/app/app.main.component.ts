import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { PrimeNG } from 'primeng/config';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { MenuService } from './app.menu.service';
import { AppComponent } from './app.component';

@Component({
    standalone: false,
    selector: 'app-main',
    templateUrl: './app.main.component.html',
})
export class AppMainComponent implements OnInit, OnDestroy {
    overlayMenuActive = false;
    staticMenuDesktopInactive = false;
    staticMenuMobileActive = false;
    layoutMenuScroller: HTMLDivElement;
    menuClick = false;
    userMenuClick = false;
    notificationMenuClick = false;
    rightMenuClick = false;
    resetMenu = false;
    menuHoverActive = false;
    topbarUserMenuActive = false;
    topbarNotificationMenuActive = false;
    rightPanelMenuActive = false;
    configActive = false;
    configClick = false;
    profileClick = false;
    inlineUserMenuActive = false;
    private navigationSubscription: Subscription;

    constructor(private menuService: MenuService, private primengConfig: PrimeNG,
        public app: AppComponent, private router: Router) {}

    ngOnInit(): void {
        this.navigationSubscription = this.router.events.pipe(filter(event => event instanceof NavigationEnd))
            .subscribe(() => {
                this.hideOverlayMenu();
                this.topbarUserMenuActive = false;
                this.topbarNotificationMenuActive = false;
            });
    }

    ngOnDestroy(): void {
        this.navigationSubscription?.unsubscribe();
        this.unblockBodyScroll();
    }

    get navigationOpen(): boolean {
        return this.isDesktop() ? !this.staticMenuDesktopInactive : this.staticMenuMobileActive;
    }

    onLayoutClick(): void {
        if (!this.userMenuClick) this.topbarUserMenuActive = false;
        if (!this.notificationMenuClick) this.topbarNotificationMenuActive = false;
        if (!this.menuClick && this.staticMenuMobileActive) this.hideOverlayMenu();
        this.menuClick = false;
        this.userMenuClick = false;
        this.notificationMenuClick = false;
    }

    onMenuButtonClick(event: Event): void {
        event.preventDefault();
        this.menuClick = true;
        this.topbarUserMenuActive = false;
        this.topbarNotificationMenuActive = false;
        if (this.isDesktop()) {
            this.staticMenuDesktopInactive = !this.staticMenuDesktopInactive;
        } else {
            this.staticMenuMobileActive = !this.staticMenuMobileActive;
            if (this.staticMenuMobileActive) {
                this.blockBodyScroll();
                requestAnimationFrame(() => {
                    if (this.staticMenuMobileActive) {
                        document.getElementById('sv-primary-navigation')?.querySelector<HTMLElement>('a, button')?.focus();
                    }
                });
            } else {
                this.unblockBodyScroll();
            }
        }
    }

    onMenuClick(event: Event): void {
        this.menuClick = true;
        this.resetMenu = false;
    }

    onTopbarUserMenuButtonClick(event: Event): void {
        event.preventDefault();
        this.userMenuClick = true;
        this.topbarUserMenuActive = !this.topbarUserMenuActive;
        this.topbarNotificationMenuActive = false;
        this.hideOverlayMenu();
    }

    onTopbarNotificationMenuButtonClick(event: Event): void {
        event.preventDefault();
        if (this.topbarNotificationMenuActive) {
            this.topbarNotificationMenuActive = false;
            this.notificationMenuClick = true;
        } else {
            this.openTasks();
        }
    }

    /** Shared entry point for the dashboard's assigned-task shortcut. */
    openTasks(): void {
        this.notificationMenuClick = true;
        this.topbarNotificationMenuActive = true;
        this.topbarUserMenuActive = false;
        this.hideOverlayMenu();
        // Keyboard users opening tasks from the dashboard can tab directly into the popover.
        document.getElementById('sv-tasks-button')?.focus();
    }

    closeTasks(): void {
        this.topbarNotificationMenuActive = false;
    }

    @HostListener('window:resize')
    onResize(): void {
        if (this.isDesktop() && this.staticMenuMobileActive) this.hideOverlayMenu();
    }

    @HostListener('document:keydown.escape')
    onEscape(): void {
        if (this.topbarNotificationMenuActive) {
            this.topbarNotificationMenuActive = false;
            document.getElementById('sv-tasks-button')?.focus();
        } else if (this.topbarUserMenuActive) {
            this.topbarUserMenuActive = false;
            document.getElementById('sv-account-button')?.focus();
        } else if (this.staticMenuMobileActive) {
            this.hideOverlayMenu();
            document.getElementById('sv-navigation-button')?.focus();
        }
    }

    closeNavigationFromBackdrop(event: Event): void {
        event.stopPropagation();
        this.hideOverlayMenu();
        document.getElementById('sv-navigation-button')?.focus();
    }

    focusMain(event: Event): void {
        event.preventDefault();
        this.hideOverlayMenu();
        requestAnimationFrame(() => document.getElementById('sv-main-content')?.focus());
    }

    // Legacy configuration components remain registered for the existing template/demo routes.
    onRightMenuClick(event: Event): void {
        event.preventDefault();
        this.rightPanelMenuActive = !this.rightPanelMenuActive;
        this.hideOverlayMenu();
    }

    onProfileClick(event: Event): void {
        this.profileClick = true;
        this.inlineUserMenuActive = !this.inlineUserMenuActive;
    }

    onTopbarSubItemClick(event: Event): void { event.preventDefault(); }
    onConfigClick(event: Event): void { this.configClick = true; }

    onRippleChange(event): void {
        this.app.ripple = event.checked;
        this.primengConfig.ripple.set(event.checked);
    }

    isHorizontal(): boolean { return false; }
    isSlim(): boolean { return false; }
    isOverlay(): boolean { return false; }
    isStatic(): boolean { return true; }
    isMobile(): boolean { return !this.isDesktop(); }
    isDesktop(): boolean { return window.innerWidth >= 1025; }
    isTablet(): boolean { return window.innerWidth <= 1024 && window.innerWidth > 640; }

    hideOverlayMenu(): void {
        this.overlayMenuActive = false;
        this.staticMenuMobileActive = false;
        this.unblockBodyScroll();
    }

    blockBodyScroll(): void { document.body.classList.add('sv-navigation-open'); }
    unblockBodyScroll(): void { document.body.classList.remove('sv-navigation-open'); }
}
