import { Component } from '@angular/core';
import { LookupComponent } from '../lookup/lookup.component';

@Component({
  selector: 'app-town-city',
  standalone: true,
  imports: [LookupComponent],
  templateUrl: './town-city.component.html',
  styleUrl: './town-city.component.scss'
})
export class TownCityComponent {

}
