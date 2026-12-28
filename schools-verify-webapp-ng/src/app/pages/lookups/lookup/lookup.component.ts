import { LATEST_TOAST_PROVIDER } from 'src/app/services/latest-toast.service';
import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { LookupMenuComponent } from '../lookup-menu/lookup-menu.component';
import { ToastModule } from 'primeng/toast';
import { PanelModule } from 'primeng/panel';
import { FormControl, FormsModule, NgModel, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Table, TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { TextareaModule } from 'primeng/textarea';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { SchoolsVerifyService } from 'src/app/services/schools-verify.service';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ConfirmPopupModule } from 'primeng/confirmpopup';

@Component({
  selector: 'app-lookup',
  standalone: true,
  imports: [LookupMenuComponent,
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
    ConfirmPopupModule

  ],
  templateUrl: './lookup.component.html',
  styleUrl: './lookup.component.scss',
  providers: [LATEST_TOAST_PROVIDER, ConfirmationService],
})
export class LookupComponent implements OnInit {


  @ViewChild("filter") filter: ElementRef;
  @ViewChild("dt") table: Table;
  updateRequest: any;
  descControl = new FormControl("", [Validators.required]);
  loading: boolean = true;
  dataList: any;

  @Input() title: string;
  @Input() subTitle: string;
  @Input() entity: string;
  @Input() tableTitle: string;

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
  }



  loadData() {
    this.schoolsVerifyService
      .getLookupData(this.entity)
      .subscribe(
        (response) => {
          this.dataList = response;
          this.loading = false;
        },
        (error) => {
          this.loading = false;
          console.error("Fetch lookup details error:", error);
          if (error.status === 402) {
            this.router.navigate(["/access"]);
          } else {
            this.router.navigate(["/error"]);
          }
        }
      );
  }

  saveData() {
    this.schoolsVerifyService
      .saveLookupData(
        this.updateRequest,
        this.entity,
      )
      .subscribe(
        (response) => {
          this.messageService.add({
            key: "tst",
            severity: "info",
            summary: "Success",
            detail: "Data saved successful",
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
      message: "Are you sure that you want delete this record?",
      icon: "pi pi-exclamation-triangle",
      accept: () => {
        this.schoolsVerifyService
          .deleteLookupData(
            this.entity,
            data.id
          )
          .subscribe(
            (response) => {
              this.messageService.add({
                key: "tst",
                severity: "warn",
                summary: "Deleted",
                detail: "The record has been deleted.",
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
    this.scrollToComponent();
    this.updateRequest = {
      id: data.id,
      description: data.description,
      code: data.code,
    };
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

  clearData() {
    this.updateRequest = {
      id: "",
      description: "",
      province: "",
    };
    this.descControl = new FormControl("", [Validators.required]);
  }
}
