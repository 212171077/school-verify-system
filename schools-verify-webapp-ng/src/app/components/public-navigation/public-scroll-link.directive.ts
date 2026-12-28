import { Directive, HostListener, inject } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

// A repeated click on the current route is ignored by the Router. Still
// honour the public navigation link if the visitor has scrolled elsewhere.
@Directive({
  selector: 'a[publicScrollLink]',
  standalone: true
})
export class PublicScrollLinkDirective {
  private readonly router = inject(Router);
  private readonly link = inject(RouterLink);
  private readonly scroller = inject(ViewportScroller);

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent): void {
    const tree = this.link.urlTree;
    if (!tree || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        this.router.serializeUrl(tree) !== this.router.url) return;
    if (tree.fragment) this.scroller.scrollToAnchor(tree.fragment);
    else this.scroller.scrollToPosition([0, 0]);
  }
}
