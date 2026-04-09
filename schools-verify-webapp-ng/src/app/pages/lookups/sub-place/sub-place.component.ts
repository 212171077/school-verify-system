import { Component } from '@angular/core';
import { LookupComponent } from '../lookup/lookup.component';

@Component({
  selector: 'app-sub-place',
  standalone: true,
  imports: [LookupComponent],
  templateUrl: './sub-place.component.html',
  styleUrl: './sub-place.component.scss'
})
export class SubPlaceComponent {

}
