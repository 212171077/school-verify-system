import { Component } from '@angular/core';
import { LookupComponent } from '../lookup/lookup.component';

@Component({
  selector: 'app-region',
  standalone: true,
  imports: [LookupComponent],
  templateUrl: './region.component.html',
  styleUrl: './region.component.scss'
})
export class RegionComponent {

}
