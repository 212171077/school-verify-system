import { sessionHasRole } from 'src/app/utilities/session-role';
import { LATEST_TOAST_PROVIDER } from 'src/app/services/latest-toast.service';
import { CommonModule } from '@angular/common';
import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService, ConfirmationService } from 'primeng/api';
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
import { SchoolEditorComponent } from '../school-editor/school-editor.component';
import { SchoolDetailsViewComponent } from '../school-details-view/school-details-view.component';

@Component({
  selector: 'app-schools-view',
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
    SelectModule,
    DatePickerModule,
    TextareaModule,
    AutoCompleteModule,
    ConfirmPopupModule,
    TooltipModule,
    TextareaModule,
    ChipModule,
    SchoolDetailsViewComponent,
    SchoolEditorComponent
  ],
  templateUrl: './schools-view.component.html',
  styleUrl: './schools-view.component.scss',
  providers: [LATEST_TOAST_PROVIDER, ConfirmationService],
})
export class SchoolsViewComponent implements OnInit {
  @ViewChild("filter") filter: ElementRef;
  @ViewChild("dt") table: Table;
  @Input() configs: any;
  loading: boolean = true;
  displaySchoolDetails: boolean = false;
  dataList: any;
  selectedSchool: any;
  title = "";
  editingSchoolId: number | null = null;
  canManageSchools = false;

  constructor(
    private schoolsVerifyService: SchoolsVerifyService,
    private router: Router,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
  ) { }

  ngOnInit(): void {
    // The backend is the authority; hide administrative mutation controls for
    // read-only roles so they are not presented with actions they cannot use.
    this.canManageSchools = sessionHasRole('ROLE_ADMIN');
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
            this.router.navigate(["/error"]);
          }
        }
      );
  }

  clear(table: Table) {
    table.clear();
    this.filter.nativeElement.value = "";
  }

  goToAddSchool() {
    this.router.navigate(['/dashboard/pages/add-school']);
  }

  updateData(data: any): void {
    if (this.canManageSchools && data?.id && !this.awaitingReview(data)) this.editingSchoolId = data.id;
  }

  awaitingReview(data: any): boolean {
    return ['PENDING_APPROVAL', 'REGISTRATION_IN_PROGRESS', 'UPDATE_IN_PROGRESS'].includes(data?.approvalStatus);
  }

  accreditationLabel(data: any): string {
    const labels: Record<string, string> = {
      APPROVED: 'Approved', PROVISIONAL_APPROVED: 'Provisionally approved', ACTIVE: 'Accredited',
      IN_ACTIVE: 'Accredited', LEGACY_VERIFIED: 'Legacy verified', PENDING_APPROVAL: 'Pending approval', UPDATE_IN_PROGRESS: 'Pending approval',
      REGISTRATION_IN_PROGRESS: 'Registration pending', REJECTED: 'Rejected'
    };
    return labels[data?.approvalStatus] ?? 'Not recorded';
  }

  schoolUpdated(): void {
    this.editingSchoolId = null;
    this.messageService.add({key: 'tst', severity: 'success', summary: 'Submitted', detail: 'School update submitted for approval.'});
    this.loadData();
  }

  deleteSchool(event: Event, data: any) {
    if (!this.canManageSchools) return;

    this.confirmationService.confirm({
      key: "confirm2",
      target: event.currentTarget,
      message: "Are you sure that you want delete this school?",
      icon: "pi pi-exclamation-triangle",
      accept: () => {
        this.schoolsVerifyService
          .schoolsVerifyGenericDelete(
            "/delete_institution_by_id/" + data.id
          )
          .subscribe(
            (response) => {
              this.messageService.add({
                key: "tst",
                severity: "warn",
                summary: "Deleted",
                detail: "The school has been deleted.",
              });
              this.loadData();
            },
            (error) => {
              console.error("Error: ", error);
              let errorMssg = error?.error?.message;
              if (errorMssg == null || errorMssg == undefined) {
                errorMssg =
                  "Sorry, our service is currently unavailable. Our team is working to fix the issue. Please try again later.";
              }
              this.messageService.add({
                key: "tst",
                severity: "error",
                summary: "Error",
                detail: errorMssg,
              });
            }
          );
      },
      reject: () => {
        //Rejected
      },
    });
  }

   showInvestigatorDialog(data: any) {
    this.selectedSchool = data;
    this.displaySchoolDetails = true;
  }

}
