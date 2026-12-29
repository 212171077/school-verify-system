import { AfterViewInit, Directive, ElementRef, Injectable, Input, NgZone, OnDestroy, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

type RevealGroup = '' | 'school';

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

  private reveal(entries: IntersectionObserverEntry[]): void {
    const enteringSchools: IntersectionObserverEntry[] = [];
    for (const entry of entries) {
      const element = entry.target as HTMLElement;
      if (!this.targets.has(element)) continue;
      if (!entry.isIntersecting) {
        element.classList.remove('sv-scroll-revealed');
        element.style.removeProperty('--sv-reveal-delay');
      } else if (!element.classList.contains('sv-scroll-revealed')) {
        if (this.targets.get(element) === 'school') enteringSchools.push(entry);
        else element.classList.add('sv-scroll-revealed');
      }
    }

    // Animate simultaneously visible school results in their reading order.
    // A single card entering later while scrolling gets no unnecessary delay.
    enteringSchools.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    enteringSchools.forEach((entry, index) => {
      const element = entry.target as HTMLElement;
      element.style.setProperty('--sv-reveal-delay', Math.min(index, 5) * 220 + 'ms');
      element.classList.add('sv-scroll-revealed');
    });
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

  ngOnDestroy(): void {
    this.reveals.unobserve(this.element.nativeElement);
  }
}
