import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { PublicScrollLinkDirective } from './public-scroll-link.directive';

@Component({
  selector: 'app-public-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, PublicScrollLinkDirective],
  templateUrl: './public-header.component.html',
  styleUrls: ['./public-navigation.scss']
})
export class PublicHeaderComponent {
  mobileMenuOpen = false;

  closeMenu(): void {
    this.mobileMenuOpen = false;
  }
}
