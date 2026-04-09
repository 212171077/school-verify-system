import { Component } from '@angular/core';
import { LookupComponent } from '../lookup/lookup.component';

@Component({
  selector: 'app-exam-centre',
  standalone: true,
  imports: [LookupComponent],
  templateUrl: './exam-centre.component.html',
  styleUrl: './exam-centre.component.scss'
})
export class ExamCentreComponent {

}
