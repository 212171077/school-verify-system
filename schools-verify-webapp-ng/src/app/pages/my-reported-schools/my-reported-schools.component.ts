import { Component } from '@angular/core';
import { ReportedSchoolsViewComponent } from '../reported-schools-view/reported-schools-view.component';
import { SchoolsVerifyService } from 'src/app/services/schools-verify.service';

@Component({
  selector: 'app-my-reported-schools',
  standalone: true,
  imports: [ReportedSchoolsViewComponent],
  templateUrl: './my-reported-schools.component.html',
})
export class MyReportedSchoolsComponent {
 configs: any;
  constructor(private schoolsVerifyService: SchoolsVerifyService) {
    this.configs = {
      serviceName: "/find_open_reported_institution/" + this.schoolsVerifyService.getUserId(),
      tableTitle: "Pending Reported Schools",
      viewInvestigator: true,
      viewReporter: true,
      viewInvestigationHistory: true,
      viewFeedback: true,
      updateEnabled: true,
      buttonColumnSize: "20",
    };
  }
}
