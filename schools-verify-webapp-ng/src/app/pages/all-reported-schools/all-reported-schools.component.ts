import { Component } from '@angular/core';
import { ReportedSchoolsViewComponent } from '../reported-schools-view/reported-schools-view.component';

@Component({
  selector: 'app-all-reported-schools',
  standalone: true,
  imports: [ReportedSchoolsViewComponent],
  templateUrl: './all-reported-schools.component.html',
})
export class AllReportedSchoolsComponent {
   configs: any;
    constructor() {
      this.configs = {
        serviceName: "/find_all_reported_institution/" ,
        tableTitle: "All Reported Schools",
        viewInvestigator: true,
        viewReporter: true,
        viewInvestigationHistory: true,
        viewFeedback: true,
        updateEnabled: false,
        buttonColumnSize: "20",
      };
    }

}
