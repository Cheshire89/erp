import { CommonModule } from '@angular/common';
import { Component, DestroyRef, Inject, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { NgSelectModule } from '@ng-select/ng-select';
import { Store } from '@ngrx/store';
import { take } from 'rxjs/operators';
import { selectCenter, selectWorkOrders } from '../../store/work-order.reducer';
import { WorkOrderActions } from '../../store/work-order.actions';
import {
  WorkOrder,
  WorkOrderState,
  WorkOrderStatus,
} from '../../store/work-order.models';
import { UtilityService } from '../../../services/utility.service';

type WorkOrderEditDialogData = {
  type?: 'default' | 'right';
  order?: WorkOrder | null;
  prefill?: {
    centerId?: string;
    startDate: Date;
    endDate: Date;
  };
};

@Component({
  selector: 'app-work-order-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgSelectModule],
  templateUrl: './work-order-edit.component.html',
  styleUrl: './work-order-edit.component.scss',
})
export class WorkOrderEditComponent {
  private readonly fb: FormBuilder = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<WorkOrderEditComponent>);
  private readonly store = inject<Store<WorkOrderState>>(Store);
  private readonly _utilityService = inject(UtilityService);
  private readonly destroyRef = inject(DestroyRef);

  private existingWorkOrders: WorkOrder[] = [];
  private currentCenterId: string | null = null;

  readonly data: WorkOrderEditDialogData;
  readonly order: WorkOrder | null;
  private prefill: WorkOrderEditDialogData['prefill'] | null = null;

  readonly statusOptions: Array<{ label: string; value: WorkOrderStatus }> = [
    { label: 'Open', value: WorkOrderStatus.Open },
    { label: 'In progress', value: WorkOrderStatus.InProgress },
    { label: 'Complete', value: WorkOrderStatus.Complete },
    { label: 'Blocked', value: WorkOrderStatus.Blocked },
  ];

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required]],
    status: [WorkOrderStatus.Open, [Validators.required]],
    startDate: ['', [Validators.required]],
    endDate: ['', [Validators.required]],
  });

  get isEdit(): boolean {
    return !!this.order?.id;
  }

  get primaryCtaLabel(): string {
    return this.isEdit ? 'Save' : 'Create';
  }

  constructor(@Inject(MAT_DIALOG_DATA) dialogData: WorkOrderEditDialogData) {
    this.data = dialogData ?? {};
    this.order = this.data.order ?? null;
    this.prefill = this.data.prefill ?? null;

    this.form.setValidators(this.noOverlappingWorkOrdersValidator());

    this.store
      .select(selectWorkOrders)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((orders) => {
        this.existingWorkOrders = orders ?? [];
        this.form.updateValueAndValidity({ emitEvent: false });
      });

    this.store
      .select(selectCenter)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((center) => {
        this.currentCenterId = center?.id ?? null;
        this.form.updateValueAndValidity({ emitEvent: false });
      });

    if (this.order) {
      const start = this._utilityService.toDate(this.order.startDate);
      const end = this._utilityService.toDate(this.order.endDate);
      const fallbackEnd = start
        ? new Date(start.getTime() + this.getExistingDurationMsOrDefault())
        : new Date();

      this.form.patchValue({
        title: this.order.title ?? '',
        status: this.order.status ?? WorkOrderStatus.Open,
        startDate: this._utilityService.formatDateForInput(
          this.order.startDate
        ),
        endDate: this._utilityService.formatDateForInput(end ?? fallbackEnd),
      });
    } else {
      const start = this.prefill?.startDate ?? new Date();
      const end =
        this.prefill?.endDate ??
        new Date(start.getTime() + this.getExistingDurationMsOrDefault());
      this.form.patchValue({
        startDate: this._utilityService.formatDateForInput(start),
        endDate: this._utilityService.formatDateForInput(end),
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close(null);
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const title = this.form.controls.title.value.trim();
    const status = this.form.controls.status.value;
    const startDateStr = this.form.controls.startDate.value;
    const endDateStr = this.form.controls.endDate.value;
    const startDate = this._utilityService.parseDateFromInput(startDateStr);
    const endDate = this._utilityService.parseDateFromInput(endDateStr);

    if (!startDate) {
      this.form.controls.startDate.setErrors({ invalid: true });
      return;
    }

    if (!endDate) {
      this.form.controls.endDate.setErrors({ invalid: true });
      return;
    }

    if (endDate.getTime() < startDate.getTime()) {
      this.form.controls.endDate.setErrors({ beforeStart: true });
      return;
    }

    if (this.isEdit && this.order) {
      this.store.dispatch(
        WorkOrderActions.updateWorkOrder({
          id: this.order.id,
          changes: { title, status, startDate, endDate },
        })
      );
      this.dialogRef.close({ ok: true });
      return;
    }

    const centerId =
      this.order?.centerId ?? this.currentCenterId ?? this.prefill?.centerId;

    if (!centerId) {
      // Fallback to store selection (keeps previous behavior)
      this.store
        .select(selectCenter)
        .pipe(take(1))
        .subscribe((center) => {
          if (!center?.id) {
            window.alert('Select a center before creating a work order.');
            return;
          }

          this.store.dispatch(
            WorkOrderActions.createWorkOrder({
              workOrder: {
                title,
                status,
                startDate,
                endDate,
                centerId: center.id,
              },
            })
          );

          this.dialogRef.close({ ok: true });
        });
      return;
    }

    this.store.dispatch(
      WorkOrderActions.createWorkOrder({
        workOrder: {
          title,
          status,
          startDate,
          endDate,
          centerId,
        },
      })
    );

    this.dialogRef.close({ ok: true });
  }

  private getExistingDurationMsOrDefault(): number {
    const defaultDurationMs = 24 * 60 * 60 * 1000;
    if (!this.order) return defaultDurationMs;

    const start = this._utilityService.toDate(this.order.startDate);
    const end = this._utilityService.toDate(this.order.endDate);
    if (!start || !end) return defaultDurationMs;

    const duration = end.getTime() - start.getTime();
    return Number.isFinite(duration) && duration > 0
      ? duration
      : defaultDurationMs;
  }

  private noOverlappingWorkOrdersValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const group = control as typeof this.form;
      const startDateStr = group.controls.startDate?.value;
      const endDateStr = group.controls.endDate?.value;

      const startDate = this._utilityService.parseDateFromInput(startDateStr);
      const endDate = this._utilityService.parseDateFromInput(endDateStr);

      // Let individual required/format validation handle missing/invalid.
      if (
        !startDate ||
        !endDate ||
        !Number.isFinite(startDate.getTime()) ||
        !Number.isFinite(endDate.getTime())
      ) {
        return null;
      }

      // If end < start, another validator already flags it.
      if (endDate.getTime() < startDate.getTime()) return null;

      const centerId = this.order?.centerId ?? this.currentCenterId;
      if (!centerId) return null;

      const currentId = this.order?.id;
      const hasOverlap = (this.existingWorkOrders ?? [])
        .filter((wo) => wo && (wo as any).centerId === centerId)
        .filter((wo) => !currentId || (wo as any).id !== currentId)
        .some((wo) => {
          const woStart = this._utilityService.toDate((wo as any).startDate);
          const woEnd = this._utilityService.toDate((wo as any).endDate);
          if (!woStart || !woEnd) return false;

          // Overlap test: [start, end] overlaps [woStart, woEnd]
          // We treat touching endpoints as non-overlapping.
          return startDate < woEnd && endDate > woStart;
        });

      return hasOverlap ? { workOrderOverlap: true } : null;
    };
  }
}
