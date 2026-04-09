import { Component } from '@angular/core';
import { LookupComponent } from '../lookup/lookup.component';

@Component({
  selector: 'app-ex-dept',
  standalone: true,
  imports: [LookupComponent],
  templateUrl: './ex-dept.component.html',
  styleUrl: './ex-dept.component.scss'
})
export class ExDeptComponent {

}
