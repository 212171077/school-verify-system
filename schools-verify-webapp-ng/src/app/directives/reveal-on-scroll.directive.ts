import { AfterViewInit, Directive, ElementRef, OnDestroy, Renderer2, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

/**
 * One-time, progressive enhancement. The element is normally visible, even
 * before observation or when animation support/preferences disable the effect.
 */
@Directive({
  selector: '[svRevealOnScroll]',
  standalone: true
})
export class RevealOnScrollDirective implements AfterViewInit, OnDestroy {
  private readonly element = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  private readonly document = inject(DOCUMENT);
  private observer?: IntersectionObserver;

  ngAfterViewInit(): void {
    const view = this.document.defaultView;
    if (!view || typeof IntersectionObserver !== 'function' ||
        view.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    this.observer = new IntersectionObserver(entries => {
      if (!this.observer || !entries.some(entry => entry.isIntersecting)) return;
      this.renderer.addClass(this.element.nativeElement, 'sv-scroll-revealed');
      this.disconnect();
    }, { rootMargin: '0px 0px -24px 0px', threshold: 0 });

    this.observer.observe(this.element.nativeElement);
  }

  ngOnDestroy(): void {
    this.disconnect();
  }

  private disconnect(): void {
    this.observer?.disconnect();
    this.observer = undefined;
  }
}
