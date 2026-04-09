import { Component } from '@angular/core';
import { LookupComponent } from '../lookup/lookup.component';

@Component({
  selector: 'app-owner-building',
  standalone: true,
  imports: [LookupComponent],
  templateUrl: './owner-building.component.html',
  styleUrl: './owner-building.component.scss'
})
export class OwnerBuildingComponent {

}
