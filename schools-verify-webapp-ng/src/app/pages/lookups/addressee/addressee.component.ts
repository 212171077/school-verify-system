import { Component } from '@angular/core';
import { LookupComponent } from '../lookup/lookup.component';

@Component({
  selector: 'app-addressee',
  standalone: true,
  imports: [LookupComponent],
  templateUrl: './addressee.component.html',
  styleUrl: './addressee.component.scss'
})
export class AddresseeComponent {

}
