import { Component } from '@angular/core';
import { LookupComponent } from '../lookup/lookup.component';

@Component({
  selector: 'app-ward',
  standalone: true,
  imports: [LookupComponent],
  templateUrl: './ward.component.html',
  styleUrl: './ward.component.scss'
})
export class WardComponent {

}
