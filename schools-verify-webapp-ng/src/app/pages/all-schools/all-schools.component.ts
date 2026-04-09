import { Component } from '@angular/core';
import { SchoolsViewComponent } from '../schools-view/schools-view.component';

@Component({
  selector: 'app-all-schools',
  standalone: true,
  imports: [SchoolsViewComponent],
  templateUrl: './all-schools.component.html',
})
export class AllSchoolsComponent {
configs = {
    serviceName: "/find_accredited_institutions",
    tableTitle: "All Schools",
    deleteEnabled: false,
    updateEnabled: false,
    buttonColumnSize: "15",
  };
}
