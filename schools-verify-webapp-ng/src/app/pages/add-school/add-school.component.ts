import { LATEST_TOAST_PROVIDER } from 'src/app/services/latest-toast.service';

import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormsModule, NgForm, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { SchoolsVerifyService } from 'src/app/services/schools-verify.service';
@Component({
  selector: 'app-add-school',
  templateUrl: './add-school.component.html',
  styleUrls: ['./add-school.component.scss'],
  standalone: true,
  imports: [
    TableModule,
    InputTextModule,
    ButtonModule,
    FormsModule,
    CommonModule,
    TagModule,
    DialogModule,
    ReactiveFormsModule,
    ToastModule,
    SelectModule,
    DatePickerModule,
    TextareaModule,
    AutoCompleteModule,
    ToastModule,
    ConfirmPopupModule,
  ],
  providers: [LATEST_TOAST_PROVIDER, ConfirmationService],
})

export class AddSchoolComponent implements OnInit {


  @ViewChild("stepForm") private stepForm?: NgForm;
  currentStep: number;
  saving = false;
  institution: any = {};
  // Dropdown options start
  dataYearOptions: any[] = [];
  instStatusOptions: any[] = [];
  provinceOptions: any[] = [];
  sectorOptions: any[] = [];
  urbanRuralOptions: any[] = [];
  noFeeSchoolOptions: any[] = [];
  typeDoEOptions: any[] = [];
  specialisationOptions: any[] = [];
  ownerLandOptions: any[] = [];
  ownerBuildingOptions: any[] = [];
  exDeptOptions: any[] = [];
  examCentreOptions: any[] = [];
  deptMunNameOptions: any[] = [];
  localMunNameOptions: any[] = [];
  wardOptions: any[] = [];
  subPlaceOptions: any[] = [];
  regionOptions: any[] = [];
  districtOptions: any[] = [];
  circuitOptions: any[] = [];
  addrInitOptions: any[] = [];
  addresseeOptions: any[] = [];
  sectionOptions: any[] = [];
  yesNoOptions: any[] = [];
  phasePEDOptions: any[] = [];

  filteredDataYearOptions: any[] = [];
  filteredInstStatusOptions: any[] = [];
  filteredSectorOptions: any[] = [];
  filteredTypeDoEOptions: any[] = [];
  filteredPhasePEDOptions: any[] = [];
  filteredSpecialisationOptions: any[] = [];
  filteredOwnerLandOptions: any[] = [];
  filteredOwnerBuildingOptions: any[] = [];
  filteredExDeptOptions: any[] = [];
  filteredExamCentreOptions: any[] = [];
  filteredProvinceOptions: any[] = [];
  filteredDeptMunNameOptions: any[] = [];
  filteredLocalMunNameOptions: any[] = [];
  filteredWardOptions: any[] = [];
  filteredSubPlaceOptions: any[] = [];
  filteredRegionOptions: any[] = [];
  filteredDistrictOptions: any[] = [];
  filteredCircuitOptions: any[] = [];
  filteredAddrInitOptions: any[] = [];
  filteredAddresseeOptions: any[] = [];
  filteredSectionOptions: any[] = [];
  filteredYesNoOptions: any[] = [];
  filteredProvinceOptionsFrom: any[] = [];
  filteredProvinceOptionsTo: any[] = [];
  filteredUrbanRuralOptions: any[] = [];
  // Dropdown options end

  formValidations = {
    1: false, 
    2: false, 
    3: false, 
    4: false, 
    5: false, 
  };
  

  constructor(
    private schoolsVerifyService: SchoolsVerifyService, 
    private route: ActivatedRoute,
   private messageService: MessageService,
      private confirmationService: ConfirmationService,
    private host: ElementRef<HTMLElement>) {

  }

  ngOnInit(): void {
    this.currentStep = 1;
    this.initDropdownOptionsData();

    this.route.queryParams.subscribe(params => {
      const id = params['id'];
      const title = params['title'];
      console.log('ID:', id, 'Title:', title);
    });
  }


  nextStep(form: NgForm) {
    this.updateFormValidity(this.currentStep, form.valid);
    if (!form.valid) {
      form.control.markAllAsTouched();
      return;
    }
    if (this.currentStep < 5) {
      this.currentStep++;
      this.focusStepTitle();
    }
  }

  prevStep(form: NgForm) {
    this.updateFormValidity(this.currentStep, form.valid);
    if (this.currentStep > 1) {
      this.currentStep--;
      this.focusStepTitle();
    }
  }

  private focusStepTitle(): void {
    // Wait until the newly selected step is rendered before moving keyboard focus.
    setTimeout(() => {
      const heading = this.host.nativeElement.querySelector<HTMLElement>('.step-panel .section-heading h5');
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: 'start' });
    });
  }

  isStepValid(step: number): boolean {
    return this.formValidations[step];
  }

  updateFormValidity(step: number, isValid: boolean): void {
    this.formValidations[step] = isValid;
  }

  goToStep(step: number): void {
    if (step === this.currentStep || this.saving) return;
    if (this.stepForm) this.updateFormValidity(this.currentStep, this.stepForm.valid);
    // Previously completed steps can be revisited, but never skip an incomplete step.
    if (step < this.currentStep || (this.isStepValid(step) &&
        Array.from({length: step - 1}, (_, i) => i + 1).every(i => this.isStepValid(i)))) {
      this.currentStep = step;
      this.focusStepTitle();
    } else {
      this.messageService.add({key: 'tst', severity: 'warn', summary: 'Incomplete form',
        detail: 'Please complete all required fields before proceeding.'});
    }
  }

  registerSchool(event: MouseEvent, form: NgForm) {
    if (this.saving) return;
    this.updateFormValidity(this.currentStep, form.valid);
    const incomplete = [1, 2, 3, 4, 5].find(step => !this.isStepValid(step));
    if (incomplete) {
      form.control.markAllAsTouched();
      this.currentStep = incomplete;
      this.focusStepTitle();
      this.messageService.add({key: 'tst', severity: 'warn', summary: 'Incomplete form',
        detail: 'Please complete all required fields before registering.'});
      return;
    }

    this.confirmationService.confirm({
      key: "confirm2",
      target: event.currentTarget,
      message: "Are you sure that all the information is correct?",
      icon: "pi pi-exclamation-triangle",
      accept: () => {
        this.saving = true;
        this.schoolsVerifyService.registerSchool(this.institution)
          .subscribe(
            (response) => {
              this.saving = false;
              this.messageService.add({
                key: "tst",
                severity: "success",
                summary: "Saved",
                detail: "Request recieved. The school will be registered once the information has been verified.",
              });
              this.clearData();
            },
            (error) => {
              this.saving = false;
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

  // Call this on form submission or when validating the form
  validateForm(step: number, form: NgForm): void {
    this.updateFormValidity(step, form.valid);
  }

  initDropdownOptionsData() {

    this.instStatusOptions = [
      { label: 'Open', value: 'OPEN' },
      { label: 'Closed', value: 'CLOSED' }
    ];
    this.urbanRuralOptions = [
      { label: 'Urban', value: 'URBAN' },
      { label: 'Rural', value: 'RURAL' }
    ];
    this.noFeeSchoolOptions = [
      { label: 'Yes', value: 'YES' },
      { label: 'No', value: 'NO' }
    ];
    this.yesNoOptions = [
      { label: 'Yes', value: 'YES' },
      { label: 'No', value: 'NO' }
    ];

    this.sectionOptions = [
      { label: '21', value: 'SECTION_21' },
      { label: '22', value: 'SECTION_22' }
    ];

    this.generateYearOptions(15);
    this.loadDropdown('Province', 'provinceOptions');
    this.loadDropdown('Sector', 'sectorOptions');
    this.loadDropdown('TypeDoE', 'typeDoEOptions');
    this.loadDropdown('Specialisation', 'specialisationOptions');
    this.loadDropdown('OwnerLand', 'ownerLandOptions');
    this.loadDropdown('OwnerBuilding', 'ownerBuildingOptions');
    this.loadDropdown('ExDept', 'exDeptOptions');
    this.loadDropdown('ExamCentre', 'examCentreOptions');
    this.loadDropdown('DeptMunName', 'deptMunNameOptions');
    this.loadDropdown('LocalMunName', 'localMunNameOptions');
    this.loadDropdown('Ward', 'wardOptions');
    this.loadDropdown('SubPlace', 'subPlaceOptions');
    this.loadDropdown('Region', 'regionOptions');
    this.loadDropdown('District', 'districtOptions');
    this.loadDropdown('Circuit', 'circuitOptions');
    this.loadDropdown('AddrInit', 'addrInitOptions');
    this.loadDropdown('Addreessee', 'addresseeOptions');
    this.loadDropdown('PhasePED', 'phasePEDOptions');

  }

  generateYearOptions(count: number): void {
    const currentYear = new Date().getFullYear();
    this.dataYearOptions = [];

    for (let i = 0; i < count; i++) {
      const year = currentYear - i;
      this.dataYearOptions.push({ label: year.toString(), value: year.toString() });
    }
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
    this.currentStep = 1;
    this.formValidations = {
      1: false, 
      2: false, 
      3: false, 
      4: false, 
      5: false, 
    };
    this.institution= {};
  }

}
