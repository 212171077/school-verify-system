import { Component } from '@angular/core';
import { LookupComponent } from '../lookup/lookup.component';

@Component({
  selector: 'app-suburb',
  standalone: true,
  imports: [LookupComponent],
  templateUrl: './suburb.component.html',
  styleUrl: './suburb.component.scss'
})
export class SuburbComponent {

}
