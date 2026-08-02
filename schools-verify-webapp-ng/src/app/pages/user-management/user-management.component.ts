import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ReactiveFormsModule, FormsModule, FormControl, Validators } from '@angular/forms';
import { MessageService, ConfirmationService } from 'primeng/api';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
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
    DropdownModule,
    CalendarModule,
    InputTextareaModule,
    AutoCompleteModule,
    ConfirmPopupModule,
    MultiSelectModule

  ],
  templateUrl: './user-management.component.html',
  styleUrl: './user-management.component.scss',
  providers: [MessageService, ConfirmationService],
})



export class UserManagementComponent implements OnInit {
  @ViewChild("filter") filter: ElementRef;
  @ViewChild("dt") table: Table;
  loading: boolean = true;
  dataList: any;
  originalDataList: any;
  updateRequest: any;
  titleOptions: any[] = [];
  filteredTitleOptions: any[] = [];
  genderOptions: any[] = [];
  filteredGenderOptions: any[] = [];
  roleOptions: Role[];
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
  titleControl = new FormControl('', Validators.required);
  genderControl = new FormControl('', Validators.required);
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
    this.schoolsVerifyService
      .userGenericGet("/find_all_user_details")
      .subscribe(
        (response) => {
          this.dataList = response;
          this.loading = false;
        },
        (error) => {
          this.loading = false;
          console.error("Fetch user details error:", error);
          if (error.status === 402) {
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
          this.loading = false;
        },
        (error) => {
          this.loading = false;
          console.error("Fetch roles details error:", error);
          if (error.status === 402) {
            this.router.navigate(["/access"]);
          } else {
            this.router.navigate(["/error"]);
          }
        }
      );
  }

  saveData() {

    const request = {
      id: this.updateRequest.id,
      name: this.updateRequest.name,
      surname: this.updateRequest.surname,
      email: this.updateRequest.email,
      idNumber: this.updateRequest.idNumber,
      cellNumber: this.updateRequest.cellNumber,
      gender: { option: this.updateRequest.gender.value },
      title: { option: this.updateRequest.title.value },
      roles: this.selectedRoles.map(role => role.code)
    };
    console.log("Update Request: ", request);

    this.schoolsVerifyService
      .saveUserData(
        request
      )
      .subscribe(
        (response) => {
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
    this.markFormControlsTouched();
    console.log("genderOptions: ", this.genderOptions);
    console.log("titleOptions: ", this.titleOptions);
    this.scrollToComponent();
    this.updateRequest = {
      id: data.id,
      name: data.name,
      surname: data.surname,
      email: data.email,
      idNumber: data.rsaId ? data.rsaId.replace(/\s+/g, '') : data.rsaId,
      cellNumber: data.cellNumber ? data.cellNumber.replace(/\s+/g, '') : data.cellNumber,
      gender: this.genderOptions.find(opt => opt.value === data.gender) || null,
      title: this.titleOptions.find(opt => opt.value === data.title) || null
    };

    this.selectedRoles = (data.roles as any[]).map((role: any) => ({
      name: role.description,
      code: role.name
    }));
    console.log("Selected Roles: ", this.selectedRoles);
    console.log("Role Options: ", this.roleOptions);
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
    this.updateRequest = {
      id: "",
      name: "",
      surname: "",
      email: "",
      idNumber: "",
      cellNumber: "",
      gender: "",
      title: "",
    };
    this.nameControl.reset();
    this.surnameControl.reset();
    this.emailControl.reset();
    this.cellNumberControl.reset();
    this.idNumberControl.reset();
    this.titleControl.reset();
    this.genderControl.reset();

    this.selectedRoles = [{ name: 'General User', code: 'ROLE_USER' }];
  }

  isFormValid(): boolean {
    return this.nameControl.valid &&
      this.surnameControl.valid &&
      this.emailControl.valid &&
      this.cellNumberControl.valid &&
      this.idNumberControl.valid &&
      this.titleControl.valid &&
      this.genderControl.valid &&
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
    if (this.selectedFilterRoles && this.selectedFilterRoles.length > 0) {
      const selectedRoleCodes = this.selectedFilterRoles.map(role => role.code);
      this.dataList = this.originalDataList.filter((user: any) => {
        return user.roles && user.roles.some((role: any) =>
          selectedRoleCodes.includes(role.name)
        );
      });
    } else {
      // Reset to original data if no filter is selected
      this.dataList = JSON.parse(JSON.stringify(this.originalDataList));
    }
  }

  clearRoleFilter() {
    this.selectedFilterRoles = [];
    this.dataList = JSON.parse(JSON.stringify(this.originalDataList));
  }

}


