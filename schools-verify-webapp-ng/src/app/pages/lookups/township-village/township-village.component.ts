import { Component } from '@angular/core';
import { LookupComponent } from '../lookup/lookup.component';

@Component({
  selector: 'app-township-village',
  standalone: true,
  imports: [LookupComponent],
  templateUrl: './township-village.component.html',
  styleUrl: './township-village.component.scss'
})
export class TownshipVillageComponent {

}
