import { Component } from '@angular/core';
import { IncidentsViewComponent } from '../incidents-view/incidents-view.component';
import { SchoolsVerifyService } from 'src/app/services/schools-verify.service';
import { sessionHasRole } from 'src/app/utilities/session-role';

@Component({
  selector: 'app-my-incidents',
  standalone: true,
  imports: [IncidentsViewComponent],
  templateUrl: './my-incidents.component.html',
})
export class MyIncidentsComponent {

  configs: any;
  constructor(private schoolsVerifyService: SchoolsVerifyService) {
    this.configs = {
      serviceName: "/find_my_open_incidents/" + this.schoolsVerifyService.getUserId(),
      tableTitle: "Pending Reported Incidents",
      viewInvestigator: true,
      viewReporter: true,
      viewInvestigationHistory: true,
      viewFeedback: true,
      updateEnabled: sessionHasRole('ROLE_INV'),
      buttonColumnSize: "20",
    };
  }

}
