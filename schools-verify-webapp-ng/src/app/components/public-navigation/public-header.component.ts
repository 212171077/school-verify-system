import { Component } from '@angular/core';
import { IsActiveMatchOptions, RouterLink, RouterLinkActive } from '@angular/router';

import { PublicScrollLinkDirective } from './public-scroll-link.directive';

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
export class PublicHeaderComponent {
  // Only highlight the selected landing-page fragment, not every home link.
  readonly sectionMatch: IsActiveMatchOptions = {
    paths: 'exact', fragment: 'exact', queryParams: 'ignored', matrixParams: 'ignored'
  };
  mobileMenuOpen = false;

  closeMenu(): void {
    this.mobileMenuOpen = false;
  }
}
