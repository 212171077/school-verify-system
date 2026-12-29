import { DOCUMENT } from '@angular/common';
import { AfterViewInit, Component, DestroyRef, ElementRef, NgZone, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PublicScrollLinkDirective } from './public-scroll-link.directive';

const landingSections = ['searchSchool', 'reportSchool', 'checkStatus', 'aboutUs', 'contactUs', 'dataPrivacy'] as const;
type LandingSection = typeof landingSections[number];

@Component({
  selector: 'app-public-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, PublicScrollLinkDirective],
  templateUrl: './public-header.component.html',
  styleUrls: ['./public-navigation.scss'],
  // Stick the component host, not the inner header whose containing block
  // is only one header tall. This also works on the Top Achievers page.
  styles: [':host { position: sticky; top: 0; z-index: 40; }']
})
export class PublicHeaderComponent implements AfterViewInit {
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly router = inject(Router);
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  readonly activeSection = signal<LandingSection | null>(null);
  mobileMenuOpen = false;

  private scheduleUpdate: () => void = () => {};
  // Desktop places the report and tracking cards side by side. Prefer the
  // tracking card when the visitor explicitly navigates to or interacts with it.
  private preferTracking = false;
  private trackingReached = false;

  ngAfterViewInit(): void {
    const win = this.document.defaultView;
    const home = this.host.nativeElement.closest('#home');
    if (!win || !home) return; // Top Achievers uses ordinary route highlighting.

    const sections = landingSections.flatMap(id => {
      const element = home.querySelector<HTMLElement>('#' + id);
      return element ? [{ id, element }] : [];
    });
    const header = this.host.nativeElement;
    let frame: number | null = null;

    this.zone.runOutsideAngular(() => {
      this.scheduleUpdate = () => {
        if (frame !== null) return;
        frame = win.requestAnimationFrame(() => {
          frame = null;
          const headerBottom = header.getBoundingClientRect().bottom;
          // Activate a section once it reaches the upper part of the usable
          // viewport, rather than waiting until it disappears under the header.
          // This also tolerates layout shifts as search results arrive.
          const line = Math.min(win.innerHeight - 1, headerBottom +
            Math.max(32, Math.min(180, (win.innerHeight - headerBottom) * .22)));
          const bounds = sections.map(({ id, element }) => ({ id, rect: element.getBoundingClientRect() }));
          const reached = bounds.filter(({ rect }) => rect.top <= line);
          let next = reached.at(-1)?.id ?? null;

          const report = bounds.find(({ id }) => id === 'reportSchool')?.rect;
          const tracking = bounds.find(({ id }) => id === 'checkStatus')?.rect;
          const sideBySide = report && tracking && Math.abs(report.top - tracking.top) <= 2;
          if (sideBySide && (next === 'reportSchool' || next === 'checkStatus')) {
            next = this.preferTracking && tracking.bottom > line ? 'checkStatus' : 'reportSchool';
          }

          if (next === 'checkStatus') this.trackingReached = true;
          else if (this.trackingReached) {
            this.preferTracking = false;
            this.trackingReached = false;
          }

          // On a short final section the document may reach its scroll limit
          // before that heading reaches the activation line.
          const privacy = bounds.find(({ id }) => id === 'dataPrivacy')?.rect;
          if (privacy && privacy.top < win.innerHeight &&
              win.scrollY + win.innerHeight >= this.document.documentElement.scrollHeight - 2) {
            next = 'dataPrivacy';
          }
          if (next !== this.activeSection()) this.zone.run(() => this.activeSection.set(next));
        });
      };

      const onServiceInteraction = (event: Event) => {
        const target = event.target as HTMLElement | null;
        const section = target?.closest?.('#reportSchool, #checkStatus');
        if (section) this.preferSection(section.id);
      };
      win.addEventListener('scroll', this.scheduleUpdate, { passive: true });
      win.addEventListener('resize', this.scheduleUpdate, { passive: true });
      home.addEventListener('focusin', onServiceInteraction);
      home.addEventListener('pointerdown', onServiceInteraction);

      // School records, filters and multi-step forms can change section
      // positions without scrolling or resizing the viewport.
      const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(this.scheduleUpdate) : null;
      observer?.observe(header);
      sections.forEach(({ element }) => observer?.observe(element));
      this.destroyRef.onDestroy(() => {
        if (frame !== null) win.cancelAnimationFrame(frame);
        win.removeEventListener('scroll', this.scheduleUpdate);
        win.removeEventListener('resize', this.scheduleUpdate);
        home.removeEventListener('focusin', onServiceInteraction);
        home.removeEventListener('pointerdown', onServiceInteraction);
        observer?.disconnect();
      });
    });

    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(event => {
      if (event instanceof NavigationEnd) this.preferSection(this.router.parseUrl(event.urlAfterRedirects).fragment);
    });
    this.preferSection(this.router.parseUrl(this.router.url).fragment);
  }

  preferSection(section: string | null): void {
    this.preferTracking = section === 'checkStatus';
    this.trackingReached = false;
    this.scheduleUpdate();
  }

  selectSection(section: LandingSection): void {
    this.preferSection(section);
    this.closeMenu();
  }

  closeMenu(): void {
    this.mobileMenuOpen = false;
  }
}
