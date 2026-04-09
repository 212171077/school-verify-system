import { Component } from '@angular/core';
import { LookupComponent } from '../lookup/lookup.component';

@Component({
  selector: 'app-dept-mun-name',
  standalone: true,
  imports: [LookupComponent],
  templateUrl: './dept-mun-name.component.html',
  styleUrl: './dept-mun-name.component.scss'
})
export class DeptMunNameComponent {

}
