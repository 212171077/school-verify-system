import { CommonModule } from '@angular/common';
import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { co } from '@fullcalendar/core/internal-common';
import { MessageService, ConfirmationService, SelectItem } from 'primeng/api';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { ChipModule } from 'primeng/chip';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { PanelModule } from 'primeng/panel';
import { Table, TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { SchoolsVerifyService } from 'src/app/services/schools-verify.service';

@Component({
  selector: 'app-incidents-view',
  standalone: true,
  imports: [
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
    DropdownModule,
    CalendarModule,
    InputTextareaModule,
    AutoCompleteModule,
    ConfirmPopupModule,
    TooltipModule,
    InputTextareaModule,
    ChipModule
  ],
  templateUrl: './incidents-view.component.html',
  styleUrl: './incidents-view.component.scss',
  providers: [MessageService, ConfirmationService],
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
    this.schoolsVerifyService
      .schoolsVerifyGenericGet(this.configs.serviceName)
      .subscribe(
        (response) => {
          this.dataList = response;
          this.loading = false;
        },
        (error) => {
          this.loading = false;
          if (error.status === 403) {
            this.router.navigate(["/access"]);
          } else {
            this.messageService.add({
              key: "tst",
              severity: "error",
              summary: "Error",
              detail: "Failed to load incidents. Please try again later.",
            });
          }
        }
      );
  }

  submitFeedback() {

    if (this.selectedStatus == undefined || this.selectedStatus == null) {
      this.messageService.add({
        key: "tst",
        severity: "warn",
        summary: "Success",
        detail: "Please select status",
      });
    } else if (
      this.feedbackDetails == undefined ||
      this.feedbackDetails == null
    ) {
      this.messageService.add({
        key: "tst",
        severity: "warn",
        summary: "Success",
        detail: "Please enter feedback details",
      });
    } else {

      const request = {
        incidentId: this.selectedIncident.id,
        feedbackDetails: this.feedbackDetails,
        status: this.selectedStatus.toString(),
      };

      console.info("request: " + JSON.stringify(request));

      this.schoolsVerifyService
        .schoolsVerifyGenericPost(
          "/save_incident_investigation",
          request
        )
        .subscribe(
          (response) => {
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

  showIncidentDetailsDialog(data: any) {
    console.log("Incident data: ", data);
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
