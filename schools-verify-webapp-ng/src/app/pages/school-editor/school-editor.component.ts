import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { SchoolsVerifyService } from 'src/app/services/schools-verify.service';

type Value = string | number | null;
type Values = Record<string, Value>;
interface Option { label: string; value: string; }
interface Field {
  key: string;
  label: string;
  type?: 'number' | 'date' | 'select';
  lookup?: string;
  options?: Option[];
  required?: boolean;
  maxLength?: number;
}
interface Group { title: string; fields: Field[]; }
const text = (key: string, label: string, required = false, maxLength = 250): Field =>
  ({ key, label, required, maxLength });
const lookup = (key: string, label: string, entity: string): Field =>
  ({ key, label, type: 'select', lookup: entity });
const choice = (key: string, label: string, options: Option[], required = false): Field =>
  ({ key, label, type: 'select', options, required });

@Component({
  selector: 'app-school-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, DialogModule, InputTextModule, SelectModule],
  templateUrl: './school-editor.component.html',
  styleUrls: ['./school-editor.component.scss']
})
export class SchoolEditorComponent implements OnInit {
  @Input({ required: true }) schoolId!: number;
  @Output() closed = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  visible = true;
  loading = true;
  saving = false;
  failed = false;
  error = '';
  groupIndex = 0;
  original: Values = {};
  values: Values = {};
  optionMap: Record<string, Option[]> = {};
  optionErrors = new Set<string>();
  readonly groups: Group[] = [
    { title: 'School details', fields: [
      text('officialInstitutionName', 'Official school name', true),
      text('natEmis', 'NAT EMIS', true),
      text('dataYear', 'Data year', true, 4),
      choice('instStatus', 'Operating status', [{label:'Open',value:'OPEN'},{label:'Closed',value:'CLOSED'}], true),
      lookup('province', 'Province', 'Province'), lookup('sector', 'Sector', 'Sector'),
      lookup('typeDoE', 'Type DoE', 'TypeDoE'), lookup('phasePED', 'Phase PED', 'PhasePED'),
      lookup('specialisation', 'Specialisation', 'Specialisation'),
      {key:'registrationDate',label:'Registration date',type:'date'},
      text('telNum','Telephone number',false,15)
    ]},
    { title: 'Ownership & examination', fields: [
      lookup('ownerLand','Owner land','OwnerLand'), lookup('ownerBuilding','Owner building','OwnerBuilding'),
      lookup('exDept','Exam department','ExDept'), lookup('examCentre','Exam centre','ExamCentre'),
      text('paypointNo','Paypoint number'), text('componentNo','Component number'), text('examNo','Exam number')
    ]},
    { title: 'Location', fields: [
      lookup('deptMunName','Department municipality','DeptMunName'), lookup('localMunName','Local municipality','LocalMunName'),
      lookup('ward','Ward','Ward'), lookup('subPlace','Sub-place','SubPlace'), lookup('region','Region','Region'),
      lookup('district','District','District'), lookup('circuit','Circuit','Circuit'),
      lookup('townshipVillage','Township / village','TownshipVillage'), lookup('townCity','Town / city','TownCity')
    ]},
    { title: 'Address', fields: [
      text('addressLine1','Address line 1'), text('addressLine2','Address line 2'), text('addressLine3','Address line 3'),
      text('addressLine4','Address line 4'), text('postCode','Postal code'), text('postAddress','Postal address'),
      lookup('addrInit','Address initial','AddrInit'), lookup('addressee','Addressee','Addreessee')
    ]},
    { title: 'Administration', fields: [
      choice('section','Section',[{label:'21',value:'SECTION_21'},{label:'22',value:'SECTION_22'}]),
      choice('noFeeSchool','No fee school',[{label:'Yes',value:'YES'},{label:'No',value:'NO'}]),
      text('sectionFunction','Section function'), text('quantile','Quantile'), text('nodalArea','Nodal area'),
      text('allocation','Allocation'),
      {key:'learners',label:'Number of learners',type:'number'},{key:'educators',label:'Number of educators',type:'number'},
      lookup('demarcationFrom','Demarcation from','Province'), lookup('demarcationTo','Demarcation to','Province'),
      text('oldNatEmis','Old NAT EMIS'), text('newNatEmis','New NAT EMIS'),
      choice('urbanRuralEnum','Urban / rural',[{label:'Urban',value:'URBAN'},{label:'Rural',value:'RURAL'}])
    ]}
  ];

  constructor(private service: SchoolsVerifyService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.failed = false;
    this.error = '';
    this.service.getSchoolEditor(this.schoolId).subscribe({
      next: values => {
        for (const group of this.groups) {
          for (const field of group.fields) {
            this.original[field.key] = values[field.key] ?? (field.type === 'number' ? null : '');
          }
        }
        this.values = {...this.original};
        this.loading = false;
        for (const lookup of new Set(this.groups.flatMap(group => group.fields.map(field => field.lookup)).filter(Boolean))) {
          this.loadOptions(lookup!);
        }
      },
      error: error => {
        this.failed = true;
        this.loading = false;
        this.error = error?.error?.message || 'Could not load school details. Please try again.';
      }
    });
  }

  loadOptions(entity: string): void {
    this.optionErrors.delete(entity);
    delete this.optionMap[entity];
    this.service.getDropDownOptions(entity).subscribe({
      next: options => this.optionMap[entity] = options.map(option => ({label: option.option, value: option.option})),
      error: () => this.optionErrors.add(entity)
    });
  }

  options(field: Field): Option[] {
    const options = field.options || this.optionMap[field.lookup!] || [];
    const current = this.original[field.key];
    // Keep a legacy value visible even if its lookup is no longer offered.
    return current && !options.some(option => option.value === current)
      ? [{label: String(current), value: String(current)}, ...options] : options;
  }

  get changes(): Values {
    const changed: Values = {};
    for (const group of this.groups) {
      for (const field of group.fields) {
        const value = this.values[field.key] ?? (field.type === 'number' ? null : '');
        if (value !== this.original[field.key]) changed[field.key] = value;
      }
    }
    return changed;
  }

  get hasChanges(): boolean { return Object.keys(this.changes).length > 0; }

  save(): void {
    if (this.saving || this.loading || this.failed || !this.hasChanges) return;
    const changes = this.changes;
    for (const group of this.groups) {
      for (const field of group.fields) {
        if (!(field.key in changes)) continue;
        const value = changes[field.key];
        if ((field.required && !String(value ?? '').trim()) ||
          (field.key === 'dataYear' && !/^\d{4}$/.test(String(value))) ||
          (field.type === 'number' && value !== null && (!Number.isInteger(value) || Number(value) < 0 || Number(value) > 2147483647))) {
          this.error = 'Please check ' + field.label + '.';
          this.groupIndex = this.groups.indexOf(group);
          return;
        }
      }
    }
    this.saving = true;
    this.error = '';
    this.service.editSchool(this.schoolId, changes).subscribe({
      next: () => { this.saving = false; this.saved.emit(); },
      error: error => {
        this.saving = false;
        this.error = error?.error?.message || 'Could not save changes. Please try again.';
      }
    });
  }
}
