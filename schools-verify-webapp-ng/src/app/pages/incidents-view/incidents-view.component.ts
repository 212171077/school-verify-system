import { LATEST_TOAST_PROVIDER } from 'src/app/services/latest-toast.service';
import { CommonModule } from '@angular/common';
import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService, ConfirmationService, SelectItem } from 'primeng/api';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { ChipModule } from 'primeng/chip';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { PanelModule } from 'primeng/panel';
import { Table, TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { SchoolsVerifyService } from 'src/app/services/schools-verify.service';
import { ReportRowActionsComponent, ReportRowAction } from 'src/app/components/report-row-actions/report-row-actions.component';

@Component({
  selector: 'app-incidents-view',
  standalone: true,
  imports: [
    ReportRowActionsComponent,
    ToastModule,
    PanelModule,
    CommonModule,
    ReactiveFormsModule,
    TableModule,
    InputTextModule,
    ButtonModule,
    FormsModule,
    TagModule,
    DialogModule,
    ReactiveFormsModule,
    SelectModule,
    DatePickerModule,
    TextareaModule,
    AutoCompleteModule,
    ConfirmPopupModule,
    TooltipModule,
    TextareaModule,
    ChipModule
  ],
  templateUrl: './incidents-view.component.html',
  styleUrls: ['./incidents-view.component.scss'],
  providers: [LATEST_TOAST_PROVIDER, ConfirmationService],
})
export class IncidentsViewComponent implements OnInit {
  @ViewChild("filter") filter: ElementRef;
  @ViewChild("dt") table: Table;
  @Input() configs: any;
  loading: boolean = true;
  dataList: any;
  selectedIncident: any;
  displayReporterDetails: boolean = false;
  displayIncidenttDetails: boolean = false;
  displayFeedbackDetails: boolean = false;
  selectedStatus: any;
  feedbackDetails: string = '';
  submittingFeedback = false;
  displayInvestigationHistory: boolean = false;
  displayInvestigatorDetails: boolean = false;
  statusList: SelectItem[];

  constructor(
    private schoolsVerifyService: SchoolsVerifyService,
    private router: Router,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
  ) { }

  ngOnInit(): void {
    this.statusList = [
      { label: "Submitted", value: "Submitted" },
      { label: "Under Investigation", value: "Under Investigation" },
      { label: "Investigation Pending", value: "Investigation Pending" },
      { label: "Closed", value: "Closed" },
    ];
    this.loadData();
  }

  loadData() {
    try {
      // call may throw synchronously if token/userId is missing — guard and normalize different response shapes
      this.schoolsVerifyService
        .schoolsVerifyGenericGet(this.configs.serviceName)
        .subscribe(
          (response: any) => {
            // normalize response: backend sometimes returns { success: true, data: [...] } or raw array
            if (response == null) {
              this.dataList = [];
            } else if (Array.isArray(response)) {
              this.dataList = response;
            } else if (response.hasOwnProperty('data') && Array.isArray(response.data)) {
              this.dataList = response.data;
            } else if (response.hasOwnProperty('success') && response.success && response.hasOwnProperty('data')) {
              // success=true but data may be the list
              this.dataList = Array.isArray(response.data) ? response.data : [];
            } else {
              // fallback: try to use response as array-like
              this.dataList = Array.isArray(response) ? response : [];
            }

            this.loading = false;
          },
          (error: any) => {
            this.loading = false;
            if (error && error.status === 403) {
              this.router.navigate(['/access']);
            } else {
              // show user friendly message and log detailed error to console
              console.error('Failed to load incidents:', error);
              this.messageService.add({
                key: 'tst',
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to load incidents. Please try again later.',
              });
            }
          }
        );
    } catch (err: any) {
      // synchronous errors (e.g., missing auth token) end up here — handle gracefully
      this.loading = false;
      console.error('Error while attempting to load incidents (synchronous):', err);
      this.messageService.add({
        key: 'tst',
        severity: 'error',
        summary: 'Error',
        detail: err && err.message ? err.message : 'Failed to load incidents. Please login and try again.',
      });
    }
  }

  submitFeedback() {
    if (this.submittingFeedback) return;

    if (this.selectedStatus == undefined || this.selectedStatus == null) {
      this.messageService.add({
        key: "tst",
        severity: "warn",
        summary: "Incomplete feedback",
        detail: "Please select status",
      });
    } else if (
      !this.feedbackDetails?.trim()
    ) {
      this.messageService.add({
        key: "tst",
        severity: "warn",
        summary: "Incomplete feedback",
        detail: "Please enter feedback details",
      });
    } else {

      const request = {
        incidentId: this.selectedIncident.id,
        feedbackDetails: this.feedbackDetails.trim(),
        status: this.selectedStatus.toString(),
      };

      this.submittingFeedback = true;

      this.schoolsVerifyService
        .schoolsVerifyGenericPost(
          "/save_incident_investigation",
          request
        )
        .subscribe(
          (response) => {
            this.submittingFeedback = false;
            this.messageService.add({
              key: "tst",
              severity: "info",
              summary: "Success",
              detail: "Investigation feedback submitted successfully",
            });
            this.loadData();
            this.displayFeedbackDetails = false;
          },
          (error) => {
            this.submittingFeedback = false;
            console.error("Error: ", error);
            if (error.status == 400) {
              this.messageService.add({
                key: "tst",
                severity: "warn",
                summary: "Error",
                detail: error.error.message,
              });
            } else {
              this.messageService.add({
                key: "tst",
                severity: "error",
                summary: "Error",
                detail:
                  "Sorry, our service is currently unavailable. Our team is working to fix the issue. Please try again later.",
              });
            }
          }
        );
    }
  }

  clear(table: Table) {
    table.clear();
    this.filter.nativeElement.value = "";
  }

  onRowAction(action: ReportRowAction, data: any): void {
    switch (action) {
      case 'details': this.showIncidentDetailsDialog(data); break;
      case 'feedback': if (this.configs.updateEnabled) this.showFeedbackDialog(data); break;
      case 'investigator': if (this.configs.viewInvestigator) this.showInvestigatorDialog(data); break;
      case 'reporter': if (this.configs.viewReporter) this.showReporterDialog(data); break;
      case 'history': if (this.configs.viewInvestigationHistory) this.showInvestigationFeedback(data); break;
    }
  }

  showIncidentDetailsDialog(data: any) {
    this.selectedIncident = data;
    this.displayIncidenttDetails = true;
  }
  showReporterDialog(data: any) {
    this.selectedIncident = data;
    this.displayReporterDetails = true;
  }

  showInvestigationFeedback(data: any) {
    this.selectedIncident = data;
    this.displayInvestigationHistory = true;
  }

  showInvestigatorDialog(data: any) {
    this.selectedIncident = data;
    this.displayInvestigatorDetails = true;
  }

  showFeedbackDialog(data: any) {
    this.selectedIncident = data;
    this.displayFeedbackDetails = true;
    this.selectedStatus = data.status;
    this.feedbackDetails = data.investigatorFeedback;
  }


}
