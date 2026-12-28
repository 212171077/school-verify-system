import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { PublicScrollLinkDirective } from './public-scroll-link.directive';

@Component({
  selector: 'app-public-footer',
  standalone: true,
  imports: [RouterLink, PublicScrollLinkDirective],
  templateUrl: './public-footer.component.html',
  styleUrls: ['./public-navigation.scss']
})
export class PublicFooterComponent {
  readonly currentYear = new Date().getFullYear();
}
