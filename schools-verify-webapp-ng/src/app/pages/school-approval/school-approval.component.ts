import { LATEST_TOAST_PROVIDER } from 'src/app/services/latest-toast.service';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { CardModule } from 'primeng/card';
import { FieldsetModule } from 'primeng/fieldset';
import { InputTextModule } from 'primeng/inputtext';
import { SplitterModule } from 'primeng/splitter';
import { DividerModule } from 'primeng/divider';
import { ButtonModule } from 'primeng/button';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DialogModule } from 'primeng/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { SchoolsVerifyService } from 'src/app/services/schools-verify.service';
import { ListboxModule } from 'primeng/listbox';
import { FormsModule } from '@angular/forms';
import { SchoolDetailsViewComponent } from '../school-details-view/school-details-view.component';

@Component({
  selector: 'app-school-approval',
  standalone: true,
  imports: [
    CommonModule,
    FieldsetModule,
    SplitterModule,
    InputTextModule,
    DividerModule,
    ButtonModule,
    ToastModule,
    ConfirmDialogModule,
    ConfirmPopupModule,
    FormsModule,
    ListboxModule,
    DialogModule,
    SchoolDetailsViewComponent],
  templateUrl: './school-approval.component.html',
  styleUrl: './school-approval.component.scss',
  providers: [ConfirmationService, LATEST_TOAST_PROVIDER]
})
export class SchoolApprovalComponent implements OnInit {
  schoolData: any = {};

  approveLoading: boolean = false;
  rejectLoading: boolean = false;
  displayDialog: boolean = false;
  loadingRejectReasons: boolean = false;
  uuid: string;
  taskId: string;
  selectedRejectReasons: any;
  rejectReasonList: any;
  title = "School Approval";


  constructor(private router: Router, private schoolsVerifyService: SchoolsVerifyService, private confirmationService: ConfirmationService, private messageService: MessageService, private activatedRoute: ActivatedRoute) {

  }

  ngOnInit() {
    this.activatedRoute.queryParams.subscribe((params) => {
      this.uuid = params["uuid"];
      this.taskId = params["task-id"];
      this.schoolsVerifyService
        .schoolsVerifyGenericGet("/find_institution_by_uuid/" + this.uuid)
        .subscribe(
          (response) => {
            console.log("School details: " + JSON.stringify(response));
            this.schoolData = response;
          },
          (error) => {
            console.error(
              "Fetch School details error: " + JSON.stringify(error)
            );
            if (error.status === 403) {
              this.router.navigate(["/access"]);
            } else {
              this.router.navigate(["/error"]);
            }
          }
        );
    });
  }

  loadRejectReason() {
    if (!this.schoolData || this.approveLoading || this.rejectLoading) return;
    this.selectedRejectReasons = [];
    this.loadingRejectReasons = true;
    this.schoolsVerifyService
      .getLookupData('RejectReason')
      .subscribe(
        (response) => {
          this.displayDialog = true;
          this.loadingRejectReasons = false;
          this.rejectReasonList = response;
        },
        (error) => {
          this.loadingRejectReasons = false;
          console.error("Fetch user details error:", error);
          if (error.status === 403) {
            this.router.navigate(["/access"]);
          } else {
            this.router.navigate(["/error"]);
          }
        }
      );
  }


  approveScool(event: MouseEvent): void {
    if (!this.schoolData || this.approveLoading || this.rejectLoading) return;
    console.log('School approved:', this.schoolData);


    this.confirmationService.confirm({
      key: 'confirm2',
      target: event.currentTarget,
      message: 'Are you sure you want to approve this school?',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.approveLoading = true;
        this.schoolsVerifyService
          .schoolsVerifyGenericPost(
            "/approve_institution",
            {
              institutionId: this.schoolData.id,
              userId: this.schoolsVerifyService.getUserId(),
              taskId: this.taskId,
              reviewVersion: this.schoolData.reviewVersion,
            }
          )
          .subscribe(
            (response) => {
              console.log("School approved successfully:", response);
              this.messageService.add({
                key: "tst",
                severity: "info",
                summary: "Success",
                detail: "School approved successfully",
              });
              this.router.navigate(["/dashboard"]);
              this.approveLoading = false;
            },
            (error) => {
              console.error("Error approving school:", error);
              this.messageService.add({
                key: "tst",
                severity: "error",
                summary: "Error",
                detail: error?.error?.message || "Error approving school",
              });
              this.approveLoading = false;
            }
          );
      },
      reject: () => {
        this.approveLoading = false;
      }
    });

  }

  rejectScool(): void {
    if (!this.schoolData || this.approveLoading || this.rejectLoading) return;
    this.rejectLoading = true;

    if (!this.selectedRejectReasons || this.selectedRejectReasons.length === 0) {
      this.messageService.add({
        key: "tst",
        severity: "warn",
        summary: "Warning",
        detail: "Please select at least one reject reason.",
      });
      this.rejectLoading = false;
      return;
    }

    this.schoolsVerifyService
      .schoolsVerifyGenericPost(
        "/reject_institution",
        {
          userId: this.schoolsVerifyService.getUserId(),
          institutionId: this.schoolData.id,
          rejectReasonIdList: this.selectedRejectReasons.map((reason: any) => reason.id),
          taskId: this.taskId,
              reviewVersion: this.schoolData.reviewVersion,
        }
      )
      .subscribe(
        (response) => {
          console.log("School rejected successfully:", response);
          this.messageService.add({
            key: "tst",
            severity: "info",
            summary: "Success",
            detail: "School rejected successfully",
          });
          this.router.navigate(["/dashboard"]);
          this.displayDialog = false
          this.rejectLoading = false;
        },
        (error) => {
          console.error("Error rejecting school:", error);
          this.messageService.add({
            key: "tst",
            severity: "error",
            summary: "Error",
            detail: error?.error?.message || "Error rejecting school",
          });
          this.displayDialog = false
          this.rejectLoading = false;
        }
      );
  }

}
