import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { MenuModule } from 'primeng/menu';

export type ReportRowAction = 'details' | 'feedback' | 'investigator' | 'reporter' | 'history';

@Component({
  selector: 'app-report-row-actions',
  standalone: true,
  imports: [CommonModule, MenuModule],
  templateUrl: './report-row-actions.component.html',
  styleUrl: './report-row-actions.component.scss',
})
export class ReportRowActionsComponent implements OnChanges {
  @Input() detailsLabel = 'View details';
  @Input() canEdit = false;
  @Input() canViewInvestigator = false;
  @Input() canViewReporter = false;
  @Input() canViewHistory = false;
  @Output() selectedAction = new EventEmitter<ReportRowAction>();
  menuItems: MenuItem[] = [];

  ngOnChanges(): void {
    const items: MenuItem[] = [];
    if (this.canViewInvestigator) items.push(this.item('View investigator', 'pi pi-user', 'investigator'));
    if (this.canViewReporter) items.push(this.item("View reporter's details", 'pi pi-id-card', 'reporter'));
    if (this.canViewHistory) items.push(this.item('View investigation history', 'pi pi-history', 'history'));
    this.menuItems = items;
  }

  private item(label: string, icon: string, action: ReportRowAction): MenuItem {
    return { label, icon, command: () => this.selectedAction.emit(action) };
  }
}
