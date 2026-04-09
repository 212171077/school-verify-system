import { Component } from '@angular/core';
import { IncidentsViewComponent } from '../incidents-view/incidents-view.component';

@Component({
  selector: 'app-all-incidents',
  standalone: true,
  imports: [IncidentsViewComponent],
  templateUrl: './all-incidents.component.html',
})
export class AllIncidentsComponent {
  configs = {
    serviceName: "/find_all_incidents",
    tableTitle: "All Reported Incidents",
    viewInvestigator: true,
    viewReporter: true,
    viewInvestigationHistory: true,
    viewFeedback: true,
    updateEnabled: false,
    buttonColumnSize: "15",
  };

}
