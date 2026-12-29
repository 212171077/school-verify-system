import { LATEST_TOAST_PROVIDER } from 'src/app/services/latest-toast.service';
import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, FormGroup, Validators, FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PublicHeaderComponent } from 'src/app/components/public-navigation/public-header.component';
import { PublicFooterComponent } from 'src/app/components/public-navigation/public-footer.component';
import { LandingScrollRevealService, RevealOnScrollDirective } from 'src/app/directives/reveal-on-scroll.directive';
import { finalize } from 'rxjs';
import { InstitutionDetails } from 'src/app/model/institution-details';
import { ReportedInstitution } from 'src/app/model/reported-institution';
import { SchoolsVerifyService } from 'src/app/services/schools-verify.service';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    InputTextModule,
    ButtonModule,
    FormsModule,
    DialogModule,
    ReactiveFormsModule,
    ToastModule,
    PublicHeaderComponent,
    PublicFooterComponent,
    RevealOnScrollDirective
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  providers: [LATEST_TOAST_PROVIDER, LandingScrollRevealService]
})
export class HomeComponent {
  @ViewChild(PublicHeaderComponent) private publicHeader?: PublicHeaderComponent;
  referenceNumber = '';
  institutions: InstitutionDetails[] = [];
  searchValue = '';
  directoryFilters = { name: '', province: '', phasePED: '', address: '' };
  showDirectoryFilters = false;
  filteredInstitutions: InstitutionDetails[] = [];
  firstRecord = 0;
  readonly pageSize = 6;
  loading = true;
  loadError = false;
  displaySchoolInfo = false;
  displayStatusReport = false;
  selectedInst: InstitutionDetails | undefined;
  reportedIns: ReportedInstitution | undefined;
  step = 1;
  reportSubmitting = false;
  statusSubmitting = false;
  contactSubmitting = false;
  contactSubmitted = false;

  personalDetailsForm: FormGroup;
  instDetailsForm: FormGroup;
  instAddressForm: FormGroup;
  contactForm: FormGroup;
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
      userCellNumber: ['', Validators.required]
    });

    this.instDetailsForm = this.fb.group({
      instName: ['', Validators.required],
      instKnownAs: ['', Validators.required],
      additionalInfo: ['', Validators.required]
    });

    this.instAddressForm = this.fb.group({
      instAddressLine1: ['', Validators.required],
      instAddressLine2: [''],
      instAddressLine3: [''],
      cityName: ['', Validators.required],
      instSuburb: ['', Validators.required],
      instPostalCode: ['', Validators.required]
    });

    this.contactForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100), Validators.pattern(/^(?=.*[a-zA-Z])(?!\d+$).{2,}$/)]],
      email: ['', [Validators.required, Validators.email]],
      cellNumber: ['', [Validators.required, Validators.pattern(/^(\+27|0)[6-8]\d{8}$/)]],
      message: ['', [Validators.required, Validators.maxLength(500), Validators.pattern(/\S/)]]
    });
  }

  ngOnInit(): void {
    this.loadInstitutions();
  }

  loadInstitutions(): void {
    this.loading = true;
    this.loadError = false;
    this.schoolsVerifyService.fetchAccreditedInstitutions().pipe(
      finalize(() => this.loading = false)
    ).subscribe({
      next: data => { this.institutions = data; this.applyDirectoryFilters(); },
      error: () => {
        this.loadError = true;
        this.institutions = [];
        this.applyDirectoryFilters();
      }
    });
  }

  get activeFilterCount(): number {
    return Object.values(this.directoryFilters).filter(value => value.trim()).length;
  }

  get pageInstitutions(): InstitutionDetails[] {
    return this.filteredInstitutions.slice(this.firstRecord, this.firstRecord + this.pageSize);
  }

  applyDirectoryFilters(): void {
    const fields = ['name', 'province', 'phasePED', 'address'] as const;
    const match = (value: string | undefined, query: string) =>
      (value || '').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
    this.filteredInstitutions = this.institutions.filter(school =>
      fields.some(field => match(school[field], this.searchValue)) &&
      fields.every(field => match(school[field], this.directoryFilters[field]))
    );
    this.firstRecord = 0;
  }

  clearSearch(): void {
    this.searchValue = '';
    this.applyDirectoryFilters();
  }

  clearDirectoryFilters(): void {
    this.directoryFilters = { name: '', province: '', phasePED: '', address: '' };
    this.applyDirectoryFilters();
  }

  get lastRecord(): number {
    return Math.min(this.firstRecord + this.pageSize, this.filteredInstitutions.length);
  }

  get remainingRecords(): number {
    return this.filteredInstitutions.length - this.lastRecord;
  }

  get pageNumber(): number {
    return Math.floor(this.firstRecord / this.pageSize) + 1;
  }

  get totalPages(): number {
    return Math.ceil(this.filteredInstitutions.length / this.pageSize);
  }

  changeDirectoryPage(direction: -1 | 1): void {
    const next = this.firstRecord + direction * this.pageSize;
    if (next < 0 || next >= this.filteredInstitutions.length) return;
    this.firstRecord = next;
    this.scrollToDiv('searchSchool');
  }

  scrollToDiv(id: string): void {
    const target = document.getElementById(id);
    if (target) {
      this.publicHeader?.preferSection(id);
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }

  startSchoolSearch(): void {
    document.getElementById('schoolSearch')?.focus({ preventScroll: true });
    this.scrollToDiv('searchSchool');
  }

  navigateToTopAchievers(): void {
    this.router.navigate(['/top-achievers']);
  }

  showSchoolInfoDialog(data: InstitutionDetails): void {
    this.selectedInst = data;
    this.displaySchoolInfo = true;
  }

  findReportedInstitution(): void {
    if (this.statusSubmitting) return;
    const reference = this.referenceNumber?.trim();
    if (!reference) {
      this.showErrorViaToast('Please enter a reference number.');
      return;
    }
    this.statusSubmitting = true;
    this.schoolsVerifyService.findReportedInstitution(encodeURIComponent(reference)).pipe(
      finalize(() => this.statusSubmitting = false)
    ).subscribe({
      next: response => {
        this.reportedIns = response;
        this.displayStatusReport = true;
      },
      error: () => this.showErrorViaToast('We could not check the report status. Please try again.')
    });
  }

  get getFormControls() {
    return this.step === 1 ? this.personalDetailsForm.controls
      : this.step === 2 ? this.instDetailsForm.controls : this.instAddressForm.controls;
  }

  onSubmit(): void {
    if (this.reportSubmitting) return;
    this.submitted = true;
    if (this.personalDetailsForm.invalid || this.instDetailsForm.invalid || this.instAddressForm.invalid) return;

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

    this.reportSubmitting = true;
    this.schoolsVerifyService.reportBogusInstitution(data).pipe(
      finalize(() => this.reportSubmitting = false)
    ).subscribe({
      next: () => {
        this.showSuccessViaToast('Thank you for reporting this school. We appreciate your help in maintaining our system\'s standards and legitimacy. An acknowledgement email with further information will be sent to you shortly.');
        this.resetForms();
      },
      error: () => this.showErrorViaToast('We apologize for the inconvenience. We are unable to submit your report at this time. Please try again later or contact our support team for assistance.')
    });
  }

  resetForms(): void {
    this.personalDetailsForm.reset();
    this.instDetailsForm.reset();
    this.instAddressForm.reset();
    this.submitted = false;
    this.step = 1;
  }

  nextStep(): void {
    this.submitted = true;
    if ((this.step === 1 && this.personalDetailsForm.valid)
        || (this.step === 2 && this.instDetailsForm.valid)) {
      this.step++;
      this.submitted = false;
    }
  }

  previousStep(): void {
    if (this.step > 1 && !this.reportSubmitting) {
      this.step--;
      this.submitted = false;
    }
  }

  submitContact(): void {
    if (this.contactSubmitting) return;
    this.contactSubmitted = true;
    if (this.contactForm.invalid) return;
    const { fullName, email, cellNumber, message } = this.contactForm.value;
    this.contactSubmitting = true;
    this.schoolsVerifyService.sendContactUsMessage(fullName.trim(), email.trim(), cellNumber.trim(), message.trim()).pipe(
      finalize(() => this.contactSubmitting = false)
    ).subscribe({
      next: () => {
        this.showSuccessViaToast('Thank you. Your message has been submitted.');
        this.contactForm.reset();
        this.contactSubmitted = false;
      },
      error: () => this.showErrorViaToast('We could not send your message. Please try again.')
    });
  }

  showErrorViaToast(msg: string): void {
    this.messageService.add({ key: 'tst', severity: 'error', summary: 'Error Message', detail: msg });
  }

  showSuccessViaToast(msg: string): void {
    this.messageService.add({ key: 'tst', severity: 'success', summary: 'Success Message', detail: msg });
  }
}
