import { LATEST_TOAST_PROVIDER } from 'src/app/services/latest-toast.service';
import { CommonModule } from '@angular/common';
import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService, SelectItem } from 'primeng/api';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { ChipModule } from 'primeng/chip';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { FieldsetModule } from 'primeng/fieldset';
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
  selector: 'app-reported-schools-view',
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
      ChipModule,
      FieldsetModule,
      
    ],
  templateUrl: './reported-schools-view.component.html',
  styleUrl: './reported-schools-view.component.scss',
  providers: [LATEST_TOAST_PROVIDER, ConfirmationService],
})
export class ReportedSchoolsViewComponent implements OnInit{
    @ViewChild("filter") filter: ElementRef;
    @ViewChild("dt") table: Table;
    @Input() configs: any;
    loading: boolean = true;
    dataList: any;
    selectedInst: any;
    displayReporterDetails: boolean = false;
    displayInstDetails: boolean = false;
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
              detail: "Failed to load data. Please try again later.",
            });
          }
        }
      );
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
        reportedInstitutionId: this.selectedInst.id,
        feedbackDetails: this.feedbackDetails.trim(),
        status: this.selectedStatus.toString(),
      };

      this.submittingFeedback = true;

      this.schoolsVerifyService
        .schoolsVerifyGenericPost(
          "/save_investigation",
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
      case 'details': this.showInstDetailsDialog(data); break;
      case 'feedback': if (this.configs.updateEnabled) this.showFeedbackDialog(data); break;
      case 'investigator': if (this.configs.viewInvestigator) this.showInvestigatorDialog(data); break;
      case 'reporter': if (this.configs.viewReporter) this.showReporterDialog(data); break;
      case 'history': if (this.configs.viewInvestigationHistory) this.showInvestigationFeedback(data); break;
    }
  }

  showInstDetailsDialog(data: any) {
    this.selectedInst = data;
    this.displayInstDetails = true;
  }
  showReporterDialog(data: any) {
    this.selectedInst = data;
    this.displayReporterDetails = true;
  }

  showInvestigationFeedback(data: any) {
    this.selectedInst = data;
    this.displayInvestigationHistory = true;
  }

  showInvestigatorDialog(data: any) {
    this.selectedInst = data;
    this.displayInvestigatorDetails = true;
  }

  showFeedbackDialog(data: any) {
    this.selectedInst = data;
    this.displayFeedbackDetails = true;
    this.selectedStatus = data.status;
    this.feedbackDetails = data.investigatorFeedback;
  }
  

}


