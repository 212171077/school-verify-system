import { AfterViewInit, Directive, ElementRef, HostListener, Injectable, Input, NgZone, OnDestroy, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

const revealStagger = { school: 220, about: 155, contact: 90, privacy: 115, achievers: 140 } as const;
type StaggeredGroup = keyof typeof revealStagger;
type RevealGroup = '' | StaggeredGroup;

/**
 * One observer per landing page. Reset a reveal only when its target leaves
 * the visible area, so returning to it replays the animation without flicker.
 */
@Injectable()
export class LandingScrollRevealService implements OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  private readonly targets = new Map<HTMLElement, RevealGroup>();
  private observer?: IntersectionObserver;

  observe(element: HTMLElement, group: RevealGroup): void {
    const view = this.document.defaultView;
    if (!view || typeof IntersectionObserver !== 'function' ||
        view.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    this.zone.runOutsideAngular(() => {
      if (!this.observer) {
        // The upper inset keeps the transition below the sticky navigation.
        this.observer = new IntersectionObserver(entries => this.reveal(entries),
          { rootMargin: '-74px 0px 0px 0px', threshold: 0 });
      }
      this.targets.set(element, group);
      this.observer.observe(element);
    });
  }

  unobserve(element: HTMLElement): void {
    this.observer?.unobserve(element);
    this.targets.delete(element);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    this.targets.clear();
  }

  finishContactReveal(): void {
    // Never fade a form or re-start its sequence after a visitor starts typing.
    for (const [element, group] of this.targets) {
      if (group === 'contact' && element.classList.contains('sv-scroll-revealed')) {
        element.classList.add('sv-scroll-completed');
      }
    }
  }

  private reveal(entries: IntersectionObserverEntry[]): void {
    const entering = new Map<StaggeredGroup, HTMLElement[]>();
    for (const entry of entries) {
      const element = entry.target as HTMLElement;
      if (!this.targets.has(element)) continue;
      if (!entry.isIntersecting) {
        element.classList.remove('sv-scroll-revealed', 'sv-scroll-completed');
        element.style.removeProperty('--sv-reveal-delay');
      } else if (!element.classList.contains('sv-scroll-revealed')) {
        const group = this.targets.get(element);
        if (group) {
          const elements = entering.get(group) ?? [];
          elements.push(element);
          entering.set(group, elements);
        } else element.classList.add('sv-scroll-revealed');
      }
    }

    // Stagger simultaneously visible content in reading order (including the
    // two-column layouts). Anything entering alone later gets no delay.
    for (const [group, elements] of entering) {
      elements.sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
      elements.forEach((element, index) => {
        element.style.setProperty('--sv-reveal-delay', Math.min(index, 5) * revealStagger[group] + 'ms');
        element.classList.add('sv-scroll-revealed');
        if (group === 'contact' && element.closest('.contact-card')?.contains(this.document.activeElement)) {
          element.classList.add('sv-scroll-completed');
        }
      });
    }
  }
}

/** Progressive enhancement: without observation, content is visible as usual. */
@Directive({
  selector: '[svRevealOnScroll]',
  standalone: true
})
export class RevealOnScrollDirective implements AfterViewInit, OnDestroy {
  @Input() svRevealOnScroll: RevealGroup = '';
  private readonly element = inject(ElementRef<HTMLElement>);
  private readonly reveals = inject(LandingScrollRevealService);

  ngAfterViewInit(): void {
    this.reveals.observe(this.element.nativeElement, this.svRevealOnScroll);
  }

  @HostListener('focusin')
  onFocus(): void {
    if (this.svRevealOnScroll === 'contact') this.reveals.finishContactReveal();
  }

  ngOnDestroy(): void {
    this.reveals.unobserve(this.element.nativeElement);
  }
}
