import { Component } from '@angular/core';
import { LookupComponent } from '../lookup/lookup.component';

@Component({
  selector: 'app-title',
  standalone: true,
  imports: [LookupComponent],
  templateUrl: './title.component.html',
  styleUrl: './title.component.scss'
})
export class TitleComponent {

}
