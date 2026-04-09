import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormsModule, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService, ConfirmationService } from 'primeng/api';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { MultiSelectModule } from 'primeng/multiselect';
import { PanelModule } from 'primeng/panel';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { SchoolsVerifyService } from 'src/app/services/schools-verify.service';

@Component({
  selector: 'app-my-profile',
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
  templateUrl: './my-profile.component.html',
  styleUrl: './my-profile.component.scss',
  providers: [MessageService, ConfirmationService],
})
export class MyProfileComponent implements OnInit {
  title = "My Profile";
  user: any;
  loading = true;
  uploadingImage = false;
  displayLoginDetails = false;
  uploadProgress = 0;
  displayProfileDetails: boolean = false;

  updateRequest: any;
  loginDetailsRequest: any;
  titleOptions: any[] = [];
  filteredTitleOptions: any[] = [];
  genderOptions: any[] = [];
  filteredGenderOptions: any[] = [];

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

  newPassControl = new FormControl('', [
    Validators.required,
    Validators.pattern('^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=])(?=\\S+$).{8,}$')
  ]);
  confirmPassControl = new FormControl('', [Validators.required]);
  oldPassControl = new FormControl('', [Validators.required]);


  constructor(
    private schoolsVerifyService: SchoolsVerifyService,
    private router: Router,
    private elementRef: ElementRef,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
  ) { }

  ngOnInit(): void {
    this.loadData();
    this.initDropdownOptionsData();
  }

  updateLoginDetails() {

    console.log("Login Details Request: ", this.loginDetailsRequest);

    this.schoolsVerifyService
      .userGenericPost(
        "/update_password",
        this.loginDetailsRequest
      )
      .subscribe(
        (response) => {
          this.messageService.add({
            key: "tst",
            severity: "info",
            summary: "Success",
            detail: "Your login details have been updated",
          })
          this.displayLoginDetails = false;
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
      roles: this.user.roles.map(role => role.name)
    };
    console.log("Update Request: ", request);

    this.schoolsVerifyService
      .updateUserData(
        request
      )
      .subscribe(
        (response) => {
          this.messageService.add({
            key: "tst",
            severity: "info",
            summary: "Success",
            detail: "Your user details have been updated",
          })
          this.schoolsVerifyService.notifyUserUpdated();
          this.displayProfileDetails = false;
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

  loadData() {

    this.loginDetailsRequest = {
      userId: this.schoolsVerifyService.getUserId(),
      oldPassword: this.oldPassControl.value,
      newPassword: this.newPassControl.value,
      confirmPassword: this.confirmPassControl.value
    }

    this.schoolsVerifyService
      .userGenericGet("/find_user_details_by_id/" + this.schoolsVerifyService.getUserId())
      .subscribe(
        (response) => {
          this.user = response;
          this.loading = false;

          this.updateRequest = {
            id: this.user.id,
            name: this.user.name,
            surname: this.user.surname,
            email: this.user.email,
            idNumber: this.user.rsaId,
            cellNumber: this.user.cellNumber,
            gender: this.genderOptions.find(opt => opt.value === this.user.gender) || null,
            title: this.titleOptions.find(opt => opt.value === this.user.title) || null
          };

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

  onProfileImageChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.uploadingImage = true;
      this.uploadProgress = 0;

      const reader = new FileReader();
      reader.onprogress = (e: ProgressEvent<FileReader>) => {
        if (e.lengthComputable) {
          this.uploadProgress = Math.round((e.loaded / e.total) * 100);
        }
      };
      reader.onload = (e: any) => {


        const image = e.target.result.split(',')[1];
        this.schoolsVerifyService
          .userGenericPost("/update_profile_image", { image: image, userId: this.schoolsVerifyService.getUserId() })
          .subscribe(
            (response) => {
              this.messageService.add({
                severity: 'success',
                summary: 'Success',
                detail: 'Profile image updated successfully'
              });
              this.uploadingImage = false;
              this.uploadProgress = 0;
              this.schoolsVerifyService.notifyUserUpdated();
              this.loadData();
            },
            (error) => {
              console.error("Update profile image error:", error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Failed to update profile image'
              });
            }
          );

      };
      reader.onerror = () => {
        this.uploadingImage = false;
        this.uploadProgress = 0;
      };
      reader.readAsDataURL(file);
    }
  }

  isFormValid(): boolean {
    return this.nameControl.valid &&
      this.surnameControl.valid &&
      this.emailControl.valid &&
      this.cellNumberControl.valid &&
      this.idNumberControl.valid &&
      this.titleControl.valid &&
      this.genderControl.valid;
  }

  get passwordsMatch(): boolean {
    return this.newPassControl.value === this.confirmPassControl.value;
  }



}
