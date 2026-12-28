import { LATEST_TOAST_PROVIDER } from 'src/app/services/latest-toast.service';
import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ReactiveFormsModule, FormsModule, FormControl, Validators } from '@angular/forms';
import { MessageService, ConfirmationService } from 'primeng/api';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { PanelModule } from 'primeng/panel';
import { Table, TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ViewChild as NgViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { SchoolsVerifyService } from 'src/app/services/schools-verify.service';
import { MultiSelectModule } from 'primeng/multiselect';

interface Role {
  name: string,
  code: string
}

@Component({
  selector: 'app-user-management',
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
    MultiSelectModule

  ],
  templateUrl: './user-management.component.html',
  styleUrl: './user-management.component.scss',
  providers: [LATEST_TOAST_PROVIDER, ConfirmationService],
})



export class UserManagementComponent implements OnInit {
  @ViewChild("filter") filter: ElementRef;
  @ViewChild("dt") table: Table;
  loading: boolean = true;
  dataList: any[] = [];
  private originalDataList: any[] = [];
  saving = false;
  updateRequest: any;
  titleOptions: any[] = [];
  filteredTitleOptions: any[] = [];
  genderOptions: any[] = [];
  filteredGenderOptions: any[] = [];
  roleOptions: Role[] = [];
  filteredRoleOptions: any[] = [];
  selectedRoles: Role[];
  selectedUser: any;
  displayUserDetails: boolean = false;
  selectedFilterRoles: Role[] = [];

  nameControl = new FormControl('', [
    Validators.required,
    Validators.minLength(2),
    Validators.maxLength(50),
    Validators.pattern('^(?=.*[a-zA-Z])(?!\\d+$).{2,}$')  // at least one letter, not digits only, min 2 chars
  ]);
  surnameControl = new FormControl('', [
    Validators.required,
    Validators.minLength(2),
    Validators.maxLength(50),
    Validators.pattern('^(?=.*[a-zA-Z])(?!\\d+$).{2,}$')  // At least one letter, not digits only, min 2 chars
  ]);
  emailControl = new FormControl('', [
    Validators.required,
    Validators.email
  ]);
  cellNumberControl = new FormControl('', [
    Validators.required,
    Validators.pattern('^[0-9]{10}$')
  ]);
  titleControl = new FormControl<string | null>(null, Validators.required);
  genderControl = new FormControl<string | null>(null, Validators.required);
  idNumberControl = new FormControl("", [Validators.required]);

  constructor(
    private schoolsVerifyService: SchoolsVerifyService,
    private router: Router,
    private elementRef: ElementRef,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
  ) { }

  ngOnInit(): void {
    this.clearData();
    this.loadData();
    this.initDropdownOptionsData();
  }

  loadData() {
    this.loading = true;
    this.schoolsVerifyService
      .userGenericGet("/find_all_user_details")
      .subscribe(
        (response) => {
          this.originalDataList = Array.isArray(response) ? response : [];
          this.filterByRoles();
          this.loading = false;
        },
        (error) => {
          this.loading = false;
          console.error("Fetch user details error:", error);
          if (error.status === 401 || error.status === 403) {
            this.router.navigate(["/access"]);
          } else {
            this.router.navigate(["/error"]);
          }
        }
      );

    this.schoolsVerifyService
      .userGenericGet("/find_all_roles")
      .subscribe(
        (response) => {
          this.roleOptions = (response as any[]).map((role: any) => ({
            name: role.description,
            code: role.name
          }));
          this.selectedRoles = this.selectedRoles.map(role =>
            this.roleOptions.find(option => option.code === role.code) || role);
        },
        (error) => {
          console.error("Fetch roles details error:", error);
          if (error.status === 401 || error.status === 403) {
            this.router.navigate(["/access"]);
          } else {
            this.router.navigate(["/error"]);
          }
        }
      );
  }

  saveData() {
    if (!this.isFormValid() || this.saving) return;
    const request = {
      id: this.updateRequest.id,
      name: this.nameControl.value,
      surname: this.surnameControl.value,
      email: this.emailControl.value,
      idNumber: this.idNumberControl.value,
      cellNumber: this.cellNumberControl.value,
      gender: { option: this.genderControl.value },
      title: { option: this.titleControl.value },
      roles: this.selectedRoles.map(role => role.code)
    };
    this.saving = true;

    this.schoolsVerifyService
      .saveUserData(
        request
      )
      .subscribe(
        (response) => {
          this.saving = false;
          this.messageService.add({
            key: "tst",
            severity: "info",
            summary: "Success",
            detail: "User details updated successfully.",
          });
          this.clearData();
          this.loadData();
        },
        (error) => {
          this.saving = false;
          console.error("Error: ", error);
          let errorMssg = error.error.message;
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
  }

  deleteData(event: Event, data: any) {

    this.confirmationService.confirm({
      key: "confirm2",
      target: event.target,
      message: "Are you sure that you want delete this user?",
      icon: "pi pi-exclamation-triangle",
      accept: () => {
        this.schoolsVerifyService
          .deleteUserData(
            data.id
          )
          .subscribe(
            (response) => {
              this.messageService.add({
                key: "tst",
                severity: "warn",
                summary: "Deleted",
                detail: "User deleted successfully.",
              });
              this.clearData();
              this.loadData();
            },
            (error) => {
              console.error("Error: ", error);
              let errorMssg = error.error.message;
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

  updateData(data: any) {
    this.updateRequest = { id: data.id };
    this.nameControl.setValue(data.name);
    this.surnameControl.setValue(data.surname);
    this.emailControl.setValue(data.email);
    this.idNumberControl.setValue(data.rsaId?.replace(/\s+/g, '') || '');
    this.cellNumberControl.setValue(data.cellNumber?.replace(/\s+/g, '') || '');
    this.genderControl.setValue(data.gender || null);
    this.titleControl.setValue(data.title || null);
    this.selectedRoles = (data.roles || []).map((role: any) =>
      this.roleOptions.find(option => option.code === role.name) ||
      {name: role.description, code: role.name});
    this.markFormControlsTouched();
    this.scrollToComponent();
  }

  scrollToComponent() {
    const element = this.elementRef.nativeElement.querySelector("#mainForm");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  }

  clear(table: Table) {
    table.clear();
    this.filter.nativeElement.value = "";
  }

  initDropdownOptionsData() {
    this.loadDropdown('Title', 'titleOptions');
    this.loadDropdown('Gender', 'genderOptions');

  }

  loadDropdown(description: string, targetProperty: string): void {
    this.schoolsVerifyService.getDropDownOptions(description).subscribe(options => {
      // Map DropDown[] to { label, value } format
      const formatted = options.map(o => ({
        label: o.option,
        value: o.option
      }));
      (this as any)[targetProperty] = formatted;
    });
  }

  filterOptions(event: any, optionsList: any[], targetProperty: string) {
    this[targetProperty] = optionsList.filter(option =>
      option.label.toLowerCase().includes(event.query.toLowerCase()));
  }


  clearData() {
    this.updateRequest = { id: null };
    this.nameControl.reset();
    this.surnameControl.reset();
    this.emailControl.reset();
    this.cellNumberControl.reset();
    this.idNumberControl.reset();
    this.titleControl.reset();
    this.genderControl.reset();

    this.selectedRoles = [this.roleOptions.find(role => role.code === 'ROLE_USER') ||
      { name: 'General User', code: 'ROLE_USER' }];
  }

  isFormValid(): boolean {
    return this.nameControl.valid &&
      this.surnameControl.valid &&
      this.emailControl.valid &&
      this.cellNumberControl.valid &&
      this.idNumberControl.valid &&
      this.titleControl.valid && this.titleOptions.some(option => option.value === this.titleControl.value) &&
      this.genderControl.valid && this.genderOptions.some(option => option.value === this.genderControl.value) &&
      this.selectedRoles?.length > 0;
  }

  markFormControlsTouched() {
    this.nameControl.markAsTouched();
    this.surnameControl.markAsTouched();
    this.titleControl.markAsTouched();
    this.genderControl.markAsTouched();
    this.idNumberControl.markAsTouched();
    this.emailControl.markAsTouched();
    this.cellNumberControl.markAsTouched();
  }

  showUserDetailsDialog(data: any) {
    this.selectedUser = data;
    this.displayUserDetails = true;
  }

  filterByRoles() {
    const selectedRoleCodes = new Set((this.selectedFilterRoles || []).map(role => role.code));
    this.dataList = selectedRoleCodes.size
      ? this.originalDataList.filter(user => (user.roles || []).some(role => selectedRoleCodes.has(role.name)))
      : [...this.originalDataList];
  }

  clearRoleFilter() {
    this.selectedFilterRoles = [];
    this.filterByRoles();
  }

}


