import { Component } from '@angular/core';
import { InstitutionDetails } from 'src/app/model/institution-details';
import { SchoolsVerifyService } from 'src/app/services/schools-verify.service';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { FormsModule, FormGroup, Validators, FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TagModule } from 'primeng/tag';
import { Table } from 'primeng/table';
import { MultiSelectModule } from 'primeng/multiselect';
import { ProgressBar } from 'primeng/progressbar';
import { Customer } from 'src/app/demo/domain/customer';
import { CustomerService } from 'src/app/demo/service/customerservice';
import { ConfirmationService, MessageService } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { InputGroup } from 'primeng/inputgroup';
import { InputGroupAddon } from 'primeng/inputgroupaddon';
import { ToastModule } from 'primeng/toast';
import { Router } from '@angular/router';


@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    TableModule,
    InputTextModule,
    ButtonModule,
    FormsModule,
    CommonModule,
    TableModule,
    TagModule,
    DialogModule,
    ReactiveFormsModule,
    ToastModule

  ],
  templateUrl: './home.component.html',
  styleUrls: [
    './home.component.scss',
    '../layout/css/layout-blue.css',
    '../theme/theme-blue.css',
    './primeflex.css',
    './primeng.min.css'
  ],
  styles: [`
    :host ::ng-deep .p-message {
      margin-left: .25em;
    }
  
        :host ::ng-deep .p-toast{
            z-index:99999;
        }
    `],
  providers: [MessageService]
})

export class HomeComponent {
  referenceNumber: string;
  institutions: InstitutionDetails[] = [];
  searchValue: string | undefined;
  loading: boolean = true;
  displaySchoolInfo: boolean;
  displayStatusReport: boolean;
  selectedInst: any;
  reportedIns: any;
  step: number = 1;
  reportForm: FormGroup;
  currentYear: number = new Date().getFullYear();

  personalDetailsForm: FormGroup;
  instDetailsForm: FormGroup;
  instAddressForm: FormGroup;
  submitted = false;

  constructor(
    private schoolsVerifyService: SchoolsVerifyService,
    private fb: FormBuilder,
    private messageService: MessageService,
    private router: Router
  ) {

    this.personalDetailsForm = this.fb.group({
      userName: ['', Validators.required],
      userSurname: ['', Validators.required],
      userEmail: ['', [Validators.required, Validators.email]],
      userCellNumber: ['', [Validators.required]]
    });

    this.instDetailsForm = this.fb.group({
      instName: ['', [Validators.required]],
      instKnownAs: ['', [Validators.required]],
      additionalInfo: ['', [Validators.required]],
    });

    this.instAddressForm = this.fb.group({
      instAddressLine1: ['', [Validators.required]],
      instAddressLine2: [''],
      instAddressLine3: [''],
      cityName: ['', [Validators.required]],
      instSuburb: ['', [Validators.required]],
      instPostalCode: ['', [Validators.required]],

    });
  }

  findReportedInstitution() {
    const reference = this.referenceNumber?.trim();
    if (reference) {
      this.schoolsVerifyService.findReportedInstitution(reference).subscribe(
        response => {
          this.reportedIns = response;
          this.displayStatusReport = true;
          // Handle the response
          console.log('Report status:', response);
        },
        error => {
          console.error('Error finding report status', error);
          this.showErrorViaToast('We could not check the report status. Please try again.');
        }
      );
    } else {
      this.showErrorViaToast('Please enter a reference number.');
    }
  }



  get getFormControls() {
    if (this.step == 1) {
      return this.personalDetailsForm.controls;
    } else if (this.step == 2) {
      return this.instDetailsForm.controls;
    } else {
      return this.instAddressForm.controls;
    }
  }

  onSubmit() {
    this.submitted = true;

    if (this.personalDetailsForm.valid && this.instDetailsForm.valid && this.instAddressForm.valid) {
      const personalDetails = this.personalDetailsForm.value;
      const instDetails = this.instDetailsForm.value;
      const instAddress = this.instAddressForm.value;

      const data = {
        userName: personalDetails.userName,
        userSurname: personalDetails.userSurname,
        userEmail: personalDetails.userEmail,
        userCellNumber: personalDetails.userCellNumber,
        instName: instDetails.instName,
        instKnownAs: instDetails.instKnownAs,
        instAddressLine1: instAddress.instAddressLine1,
        instAddressLine2: instAddress.instAddressLine2,
        instAddressLine3: instAddress.instAddressLine3,
        cityName: instAddress.cityName,
        instSuburb: instAddress.instSuburb,
        instPostalCode: instAddress.instPostalCode,
        additionalInfo: instDetails.additionalInfo
      };

      this.schoolsVerifyService.reportBogusInstitution(data).subscribe(
        response => {
          this.showSuccessViaToast('Thank you for reporting this school. We appreciate your help in maintaining our system\'s standards and legitimacy. An acknowledgement email with further information will be sent to you shortly.');
          this.resetForms();
        },
        error => {
          console.error('Error submitting report:', error);
         this.showErrorViaToast('We apologize for the inconvenience. We are unable to submit your report at this time. Please try again later or contact our support team for assistance.');
        }
      );
    } else {
      console.log('Form is invalid. [isPersonalDetailsValid:', this.personalDetailsForm.valid, 'isInstDetailsValid:', this.instDetailsForm.valid, 'isInstAddressValid:', this.instAddressForm.valid, ']');
      return;
    }
  }

  resetForms() {
    this.personalDetailsForm.reset();
    this.instDetailsForm.reset();
    this.instAddressForm.reset();
    this.submitted = false;
    this.step = 1;
  }

  nextStep() {
    console.log('Next Step Clicked, Form', this.reportForm);
    this.submitted = true;
    if (this.step == 1) {
      if (this.personalDetailsForm.invalid) {
        return;
      }
      this.step++;
      this.submitted = false;

    } else if (this.step == 2) {
      if (this.instDetailsForm.invalid) {
        return;
      }
      this.step++;
      this.submitted = false;
    } else if (this.step == 3) {
      if (this.instAddressForm.invalid) {
        return;
      }

    }

  }



  ngOnInit(): void {

    this.schoolsVerifyService.fetchAccreditedInstitutions().subscribe(
      data => {
        this.institutions = data
        this.loading = false;
      },
      error => console.error('Error fetching institutions', error)
    );
  }

  clear(table: Table) {
    table.clear();
    this.searchValue = ''
  }

  scrollToDiv(id: string): void {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    } else {
      console.error(`Element with ID '${id}' not found.`);
    }
  }

  navigateToTopAchievers(): void {
    this.router.navigate(['/top-achievers']);
  }

  showSchoolInfoDialog(data: any) {
    this.selectedInst = data;
    console.log('Selected School', data);
    this.displaySchoolInfo = true;
  }



  resetForm(): void {
    this.reportForm.reset();
    this.step = 1;
  }



  previousStep() {
    if (this.step > 1) {
      this.step--;
    }
  }

  validateCurrentStepFields() {
    const controls = this.getCurrentStepControls();
    console.log('Validating fields', controls);

    controls.forEach((control) => {
      const field = this.reportForm.get(control);
      if (field) {
        console.log('Field found', field);

        field.markAsTouched();
        //field.updateValueAndValidity();
      } else {
        console.error('Field not found', control);
      }
    });
  }

  private getCurrentStepControls(): string[] {
    switch (this.step) {
      case 1:
        return ['userName', 'userSurname', 'userEmail', 'userCellNumber'];
      case 2:
        return ['instName', 'instKnownAs', 'additionalInfo'];
      case 3:
        return ['instAddressLine1', 'cityName', 'instSuburb', 'instPostalCode'];
      default:
        return [];
    }
  }


  showInfoViaToast(msg : any) { 
    this.messageService.add({ key: 'tst', severity: 'info', summary: 'Info Message', detail: msg });
  }

  showWarnViaToast(msg : any) {
    this.messageService.add({ key: 'tst', severity: 'warn', summary: 'Warn Message', detail: msg });
  }

  showErrorViaToast(msg : any) {
    this.messageService.add({ key: 'tst', severity: 'error', summary: 'Error Message', detail: msg });
  }

  showSuccessViaToast(msg : any) {
    this.messageService.add({ key: 'tst', severity: 'success', summary: 'Success Message', detail: msg });
  }


}
