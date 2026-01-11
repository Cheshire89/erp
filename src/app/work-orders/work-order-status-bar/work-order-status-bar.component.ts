import { NgClass } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { WorkOrder } from '../store/work-order.models';
import { WorkOrderEditButtonComponent } from '../work-order-edit-button/work-order-edit-button.component';

export type WorkOrderBarVm = {
  trackKey: string;
  order: WorkOrder;
  leftPx: number;
  widthPx: number;
  topPx: number;
};

@Component({
  selector: 'app-work-order-status-bar',
  standalone: true,
  imports: [NgClass, WorkOrderEditButtonComponent],
  templateUrl: './work-order-status-bar.component.html',
  styleUrl: './work-order-status-bar.component.scss',
})
export class WorkOrderStatusBarComponent {
  @Input({ required: true }) bar!: WorkOrderBarVm;

  @Input() openMenuKey: string | null = null;
  @Output() openMenuKeyChange = new EventEmitter<string | null>();

  @Output() edit = new EventEmitter<WorkOrder>();
  @Output() delete = new EventEmitter<WorkOrder>();

  onEdit(order: WorkOrder) {
    this.edit.emit(order);
  }

  onDelete(order: WorkOrder) {
    this.delete.emit(order);
  }
}
