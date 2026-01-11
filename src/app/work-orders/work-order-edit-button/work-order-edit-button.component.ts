import { Component, EventEmitter, Input, Output } from '@angular/core';
import { WorkOrder } from '../store/work-order.models';

@Component({
  selector: 'app-work-order-edit-button',
  standalone: true,
  imports: [],
  templateUrl: './work-order-edit-button.component.html',
  styleUrl: './work-order-edit-button.component.scss',
})
export class WorkOrderEditButtonComponent {
  @Input() openMenuKey: string | null = null;
  @Input() menuKey: string | null = null;
  @Input() order: WorkOrder | null = null;

  @Output() openMenuKeyChange = new EventEmitter<string | null>();
  @Output() edit = new EventEmitter<WorkOrder>();
  @Output() delete = new EventEmitter<WorkOrder>();

  constructor() {}

  get isOpen(): boolean {
    return !!this.menuKey && this.openMenuKey === this.menuKey;
  }

  toggleMenu(event: MouseEvent) {
    event.stopPropagation();
    if (!this.menuKey) return;
    this.openMenuKeyChange.emit(this.isOpen ? null : this.menuKey);
  }

  onEdit(event?: MouseEvent) {
    event?.stopPropagation();
    if (!this.order) return;
    this.edit.emit(this.order);
    this.openMenuKeyChange.emit(null);
  }

  onDelete(event?: MouseEvent) {
    event?.stopPropagation();
    if (!this.order) return;
    this.delete.emit(this.order);
    this.openMenuKeyChange.emit(null);
  }
}
