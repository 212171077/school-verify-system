import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DialogModule } from 'primeng/dialog';
import { DividerModule } from 'primeng/divider';
import { FieldsetModule } from 'primeng/fieldset';
import { InputTextModule } from 'primeng/inputtext';
import { ListboxModule } from 'primeng/listbox';
import { SplitterModule } from 'primeng/splitter';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-school-details-view',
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
    DialogModule],
  templateUrl: './school-details-view.component.html',
  styleUrl: './school-details-view.component.scss'
})
export class SchoolDetailsViewComponent {
  @Input() schoolData: any;
  @Input() title: any;

}
