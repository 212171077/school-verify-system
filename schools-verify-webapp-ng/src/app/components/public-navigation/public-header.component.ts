import { DOCUMENT } from '@angular/common';
import { AfterViewInit, Component, DestroyRef, ElementRef, NgZone, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PublicScrollLinkDirective } from './public-scroll-link.directive';

const landingSections = ['searchSchool', 'reportSchool', 'checkStatus', 'aboutUs', 'contactUs', 'topAchievers', 'dataPrivacy'] as const;
type LandingSection = typeof landingSections[number];

@Component({
  selector: 'app-public-header',
  standalone: true,
  imports: [RouterLink, PublicScrollLinkDirective],
  templateUrl: './public-header.component.html',
  styleUrls: ['./public-navigation.scss'],
  styles: [':host { position: sticky; top: 0; z-index: 40; }']
})
export class PublicHeaderComponent implements AfterViewInit {
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);
  readonly activeSection = signal<LandingSection | null>(null);
  mobileMenuOpen = false;

  ngAfterViewInit(): void {
    const win = this.document.defaultView;
    const home = this.host.nativeElement.closest('#home');
    if (!win || !home) return;

    const sections = landingSections.flatMap(id => {
      const element = home.querySelector<HTMLElement>('#' + id);
      return element ? [{ id, element }] : [];
    });
    const header = this.host.nativeElement;
    let frame: number | null = null;

    this.zone.runOutsideAngular(() => {
      const scheduleUpdate = () => {
        if (frame !== null) return;
        frame = win.requestAnimationFrame(() => {
          frame = null;
          const headerBottom = header.getBoundingClientRect().bottom;
          // All menu sections now occupy their own row. Activate the nearest
          // section reaching the upper part of the usable viewport.
          const line = Math.min(win.innerHeight - 1, headerBottom +
            Math.max(32, Math.min(180, (win.innerHeight - headerBottom) * .22)));
          const bounds = sections.map(({ id, element }) => ({ id, rect: element.getBoundingClientRect() }));
          let next = bounds.filter(({ rect }) => rect.top <= line).at(-1)?.id ?? null;

          // At the scroll limit, the last section may be visible before its
          // heading can reach the activation line.
          const privacy = bounds.find(({ id }) => id === 'dataPrivacy')?.rect;
          if (privacy && privacy.top < win.innerHeight &&
              win.scrollY + win.innerHeight >= this.document.documentElement.scrollHeight - 2) {
            next = 'dataPrivacy';
          }
          if (next !== this.activeSection()) this.zone.run(() => this.activeSection.set(next));
        });
      };

      win.addEventListener('scroll', scheduleUpdate, { passive: true });
      win.addEventListener('resize', scheduleUpdate, { passive: true });
      // Results, filters and the multi-step report can change the layout.
      const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleUpdate) : null;
      observer?.observe(header);
      sections.forEach(({ element }) => observer?.observe(element));
      scheduleUpdate();
      this.destroyRef.onDestroy(() => {
        if (frame !== null) win.cancelAnimationFrame(frame);
        win.removeEventListener('scroll', scheduleUpdate);
        win.removeEventListener('resize', scheduleUpdate);
        observer?.disconnect();
      });
    });
  }

  closeMenu(): void {
    this.mobileMenuOpen = false;
  }
}
