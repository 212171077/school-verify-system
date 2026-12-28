import { LATEST_TOAST_PROVIDER } from 'src/app/services/latest-toast.service';
import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormsModule, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { MessageService, ConfirmationService } from 'primeng/api';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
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
    SelectModule,
    DatePickerModule,
    TextareaModule,
    AutoCompleteModule,
    ConfirmPopupModule,
    MultiSelectModule

  ],
  templateUrl: './my-profile.component.html',
  styleUrl: './my-profile.component.scss',
  providers: [LATEST_TOAST_PROVIDER, ConfirmationService],
})
export class MyProfileComponent implements OnInit {
  title = "My Profile";
  user: any;
  loading = true;
  uploadingImage = false;
  displayLoginDetails = false;
  uploadProgress = 0;
  displayProfileDetails: boolean = false;
  savingProfile = false;
  savingPassword = false;
  loadingProfileOptions = true;
  private profileOptionsLoaded = false;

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

  titleControl = new FormControl<string | null>(null, Validators.required);
  genderControl = new FormControl<string | null>(null, Validators.required);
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

  openPasswordDialog() {
    this.resetPasswordFields();
    this.displayLoginDetails = true;
  }

  focusDialogField(id: string): void {
    // PrimeNG's default delayed focus can steal focus while the user is typing.
    // Only transfer focus if it is still outside the dialog after it opens.
    const input = this.elementRef.nativeElement.querySelector('#' + id) as HTMLElement | null;
    const dialog = input?.closest('[role="dialog"]');
    if (dialog && !dialog.contains(input.ownerDocument.activeElement)) {
      input.focus();
    }
  }

  private resetPasswordFields() {
    this.oldPassControl.reset();
    this.newPassControl.reset();
    this.confirmPassControl.reset();
  }

  get canUpdatePassword(): boolean {
    return !this.savingPassword && this.oldPassControl.valid &&
      this.newPassControl.valid && this.confirmPassControl.valid && this.passwordsMatch;
  }

  updateLoginDetails() {
    if (!this.canUpdatePassword) return;
    this.savingPassword = true;
    const request = {
      userId: this.schoolsVerifyService.getUserId(),
      oldPassword: this.oldPassControl.value,
      newPassword: this.newPassControl.value,
      confirmPassword: this.confirmPassControl.value
    };

    this.schoolsVerifyService
      .userGenericPost(
        "/update_password",
        request
      )
      .subscribe(
        (response) => {
          this.messageService.add({
            key: "tst",
            severity: "info",
            summary: "Success",
            detail: "Your login details have been updated",
          })
          this.savingPassword = false;
          this.resetPasswordFields();
          this.displayLoginDetails = false;
        },
        (error) => {
          this.savingPassword = false;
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

  openProfileDialog() {
    if (this.loading || !this.user || this.loadingProfileOptions) return;
    if (!this.profileOptionsLoaded) {
      this.initDropdownOptionsData(true);
      return;
    }
    this.populateProfileForm();
    this.displayProfileDetails = true;
  }

  private populateProfileForm() {
    const user = this.user;
    this.nameControl.reset(user.name);
    this.surnameControl.reset(user.surname);
    this.emailControl.reset(user.email);
    this.idNumberControl.reset(user.rsaId || '');
    this.cellNumberControl.reset(user.cellNumber?.replace(/\s+/g, '') || '');
    this.titleControl.reset(user.title || null);
    this.genderControl.reset(user.gender || null);
  }

  saveData() {
    if (!this.isFormValid() || this.savingProfile) return;
    const request = {
      id: this.user.id,
      name: this.nameControl.value,
      surname: this.surnameControl.value,
      email: this.emailControl.value,
      idNumber: this.idNumberControl.value,
      cellNumber: this.cellNumberControl.value,
      gender: { option: this.genderControl.value },
      title: { option: this.titleControl.value },
      roles: (this.user.roles || []).map(role => role.name)
    };
    this.savingProfile = true;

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
          this.savingProfile = false;
          this.displayProfileDetails = false;
          this.loadData();
        },
        (error) => {
          this.savingProfile = false;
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

    this.loading = true;

    this.schoolsVerifyService
      .userGenericGet("/find_user_details_by_id/" + this.schoolsVerifyService.getUserId())
      .subscribe(
        (response) => {
          this.user = response;
          this.loading = false;

          this.populateProfileForm();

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

  }

  initDropdownOptionsData(openAfterLoad = false) {
    this.loadingProfileOptions = true;
    forkJoin({
      titles: this.schoolsVerifyService.getDropDownOptions('Title'),
      genders: this.schoolsVerifyService.getDropDownOptions('Gender')
    }).pipe(finalize(() => this.loadingProfileOptions = false)).subscribe({
      next: ({ titles, genders }) => {
        this.titleOptions = titles.map(o => ({ label: o.option, value: o.option }));
        this.genderOptions = genders.map(o => ({ label: o.option, value: o.option }));
        this.profileOptionsLoaded = true;
        if (openAfterLoad && this.user) {
          this.populateProfileForm();
          this.displayProfileDetails = true;
        }
      },
      error: () => {
        this.profileOptionsLoaded = false;
        this.messageService.add({
          key: 'tst',
          severity: 'error',
          summary: 'Unable to load profile options',
          detail: 'Select Update to try again.'
        });
      }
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
              this.uploadingImage = false;
              this.uploadProgress = 0;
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
      this.titleControl.valid && this.titleOptions.some(option => option.value === this.titleControl.value) &&
      this.genderControl.valid && this.genderOptions.some(option => option.value === this.genderControl.value);
  }

  get passwordsMatch(): boolean {
    return this.newPassControl.value === this.confirmPassControl.value;
  }



}
