import { Component, HostListener, inject } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { VIEW_SCALE, ViewScale } from '../../models';
import { FormsModule } from '@angular/forms';
import { AsyncPipe, NgClass, TitleCasePipe } from '@angular/common';
import {
  WorkOrder,
  WorkOrderCenter,
  WorkOrderState,
} from '../store/work-order.models';
import { Store } from '@ngrx/store';
import {
  selectCenter,
  selectCenters,
  selectScale,
  selectWorkOrders,
  selectWorkSegments,
} from '../store/work-order.reducer';
import { WorkOrderActions } from '../store/work-order.actions';
import { Observable, combineLatest, map, shareReplay, timer } from 'rxjs';
import { MatIcon } from '@angular/material/icon';
import { WorkOrderStatusBarComponent } from '../work-order-status-bar/work-order-status-bar.component';
import { DialogService } from '../../dialog/services/dialog.service';
import { WorkOrderEditComponent } from '../dialogs/work-order-edit/work-order-edit.component';

type WorkOrderBarVm = {
  trackKey: string;
  order: WorkOrder;
  leftPx: number;
  widthPx: number;
  topPx: number;
};

@Component({
  selector: 'app-work-orders-page',
  standalone: true,
  imports: [
    NgClass,
    NgSelectModule,
    FormsModule,
    TitleCasePipe,
    AsyncPipe,
    MatIcon,
    WorkOrderStatusBarComponent,
  ],
  templateUrl: './work-orders-page.component.html',
  styleUrl: './work-orders-page.component.scss',
})
export class WorkOrdersPageComponent {
  private store: Store<WorkOrderState> = inject(Store<WorkOrderState>);
  private dialogService: DialogService = inject(DialogService);

  openMenuKey: string | null = null;

  hoverAddPill: {
    centerId: string;
    leftPx: number;
    topPx: number;
    startDate: Date;
    endDate: Date;
  } | null = null;

  segments$ = this.store.select(selectWorkSegments);

  viewScale$ = this.store.select(selectScale);
  viewScaleOptions = VIEW_SCALE;

  segmentWidth$ = this.viewScale$.pipe(map((scale) => getSegmentWidth(scale)));

  /** Bright marker line indicating the current moment within the visible timeline. */
  nowMarkerLeftPx$ = combineLatest([
    this.segments$,
    this.segmentWidth$,
    timer(0, 60_000),
  ]).pipe(
    map(([segments, segmentWidth]) =>
      calcNowMarkerLeftPx(segments, segmentWidth, new Date())
    ),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  workCenter$: Observable<WorkOrderCenter | null> =
    this.store.select(selectCenter);
  workCenters$: Observable<WorkOrderCenter[]> =
    this.store.select(selectCenters);

  workOrders$: Observable<WorkOrder[]> = this.store.select(selectWorkOrders);

  /**
   * Bars keyed by `${centerId}` so the template can render bars per center row.
   * Each bar spans across multiple segments continuously.
   */
  barsByCenter$ = combineLatest([
    this.segments$,
    this.workOrders$,
    this.segmentWidth$,
  ]).pipe(
    map(([segments, workOrders, segmentWidth]) =>
      buildBarsByCenter(segments, workOrders, segmentWidth)
    ),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  constructor() {
    this.store.dispatch(WorkOrderActions.loadWorkCenters());
    this.store.dispatch(WorkOrderActions.loadWorkOrders());
  }

  onScaleChange(scale: ViewScale) {
    this.store.dispatch(WorkOrderActions.setScale({ scale }));
  }

  onCenterSelected(center: WorkOrderCenter) {
    this.store.dispatch(WorkOrderActions.setCenter({ center }));
  }

  toggleMenu(trackKey: string, event: MouseEvent) {
    event.stopPropagation();
    this.openMenuKey = this.openMenuKey === trackKey ? null : trackKey;
  }

  closeMenu() {
    this.openMenuKey = null;
  }

  onEdit(order: WorkOrder, event?: MouseEvent) {
    event?.stopPropagation();
    this.closeMenu();

    this.dialogService.openDialog(WorkOrderEditComponent, 'right', { order });
  }

  onDelete(order: WorkOrder, event?: MouseEvent) {
    event?.stopPropagation();
    this.closeMenu();

    const ok = window.confirm(`Delete "${order.title}"?`);
    if (!ok) return;

    this.store.dispatch(WorkOrderActions.deleteWorkOrder({ id: order.id }));
  }

  onTimelineRowMouseMove(
    event: MouseEvent,
    centerId: string,
    segments: { startIso: string; endIso: string }[],
    segmentWidth: number
  ) {
    const target = event.target as HTMLElement | null;
    if (target?.closest('.work-order-bar')) {
      this.hoverAddPill = null;
      return;
    }

    const rowEl = event.currentTarget as HTMLElement | null;
    const innerEl = rowEl?.closest(
      '.grid__timeline-inner'
    ) as HTMLElement | null;
    if (!rowEl || !innerEl) {
      this.hoverAddPill = null;
      return;
    }

    if (
      !segments?.length ||
      !Number.isFinite(segmentWidth) ||
      segmentWidth <= 0
    ) {
      this.hoverAddPill = null;
      return;
    }

    const innerRect = innerEl.getBoundingClientRect();
    const rowRect = rowEl.getBoundingClientRect();

    const x = event.clientX - innerRect.left;
    const segmentIndex = Math.floor(x / segmentWidth);
    if (segmentIndex < 0 || segmentIndex >= segments.length) {
      this.hoverAddPill = null;
      return;
    }

    const seg = segments[segmentIndex];
    const startDate = new Date(seg.startIso);
    const endDate = new Date(seg.endIso);

    // Place pill roughly centered within the hovered row, snapped to segment center.
    const leftPx = segmentIndex * segmentWidth + segmentWidth / 2;
    const topPx = rowRect.top - innerRect.top + rowRect.height / 2;

    this.hoverAddPill = {
      centerId,
      leftPx,
      topPx,
      startDate,
      endDate,
    };
  }

  onTimelineRowMouseLeave() {
    this.hoverAddPill = null;
  }

  onTimelineRowClick(
    event: MouseEvent,
    center: WorkOrderCenter,
    segments: { startIso: string; endIso: string }[],
    segmentWidth: number
  ) {
    const target = event.target as HTMLElement | null;
    if (target?.closest('.work-order-bar')) return;

    // Prefer the hover state (already snapped to a segment).
    const hover = this.hoverAddPill;
    const startDate = hover?.startDate ?? null;
    const endDate = hover?.endDate ?? null;
    if (!startDate || !endDate) return;

    this.store.dispatch(WorkOrderActions.setCenter({ center }));
    this.dialogService.openDialog(WorkOrderEditComponent, 'right', {
      prefill: {
        centerId: center.id,
        startDate,
        endDate,
      },
    });
  }

  @HostListener('document:click')
  onDocumentClick() {
    this.closeMenu();
  }

  @HostListener('document:keydown.escape')
  onDocumentEscape() {
    this.closeMenu();
  }
}

function calcNowMarkerLeftPx(
  segments: { startIso: string; endIso: string }[],
  segmentWidthPx: number,
  now: Date
): number | null {
  if (!segments?.length) return null;
  if (!Number.isFinite(segmentWidthPx) || segmentWidthPx <= 0) return null;

  const firstSegStart = toDate(segments[0].startIso);
  const lastSegEnd = toDate(segments[segments.length - 1].endIso);
  const totalDurMs = lastSegEnd.getTime() - firstSegStart.getTime();
  const timelineWidthPx = segments.length * segmentWidthPx;
  if (!Number.isFinite(totalDurMs) || totalDurMs <= 0) return null;
  if (!Number.isFinite(timelineWidthPx) || timelineWidthPx <= 0) return null;

  const nowMs = now.getTime();
  if (nowMs < firstSegStart.getTime() || nowMs > lastSegEnd.getTime()) {
    return null;
  }

  const leftPx =
    ((nowMs - firstSegStart.getTime()) / totalDurMs) * timelineWidthPx;
  return clampPx(leftPx);
}

function buildBarsByCenter(
  segments: { key: string; startIso: string; endIso: string }[],
  workOrders: WorkOrder[],
  segmentWidthPx: number
): Record<string, WorkOrderBarVm[]> {
  if (!segments?.length || !workOrders?.length) return {};
  if (!Number.isFinite(segmentWidthPx) || segmentWidthPx <= 0) return {};

  const laneByOrderId = assignLanesByCenter(workOrders);
  const out: Record<string, WorkOrderBarVm[]> = {};

  // Calculate the total timeline
  const firstSegStart = toDate(segments[0].startIso);
  const lastSegEnd = toDate(segments[segments.length - 1].endIso);
  const totalDurMs = lastSegEnd.getTime() - firstSegStart.getTime();
  const timelineWidthPx = segments.length * segmentWidthPx;

  if (!Number.isFinite(totalDurMs) || totalDurMs <= 0) return {};
  if (!Number.isFinite(timelineWidthPx) || timelineWidthPx <= 0) return {};

  for (const order of workOrders) {
    const orderStart = toDate((order as any).startDate);
    const orderEnd = toDate((order as any).endDate);

    // Skip if order doesn't overlap with visible timeline
    if (orderEnd <= firstSegStart || orderStart >= lastSegEnd) continue;

    // Calculate position relative to entire timeline
    const visibleStartMs = Math.max(
      orderStart.getTime(),
      firstSegStart.getTime()
    );
    const visibleEndMs = Math.min(orderEnd.getTime(), lastSegEnd.getTime());

    const leftPx =
      ((visibleStartMs - firstSegStart.getTime()) / totalDurMs) *
      timelineWidthPx;
    const widthPx =
      ((visibleEndMs - visibleStartMs) / totalDurMs) * timelineWidthPx;

    const lane = laneByOrderId[order.id] ?? 0;
    const topPx = 3 + lane * 18;

    const key = order.centerId;
    const bar: WorkOrderBarVm = {
      trackKey: order.id,
      order,
      leftPx: clampPx(leftPx),
      widthPx: clampPx(widthPx),
      topPx,
    };

    (out[key] ??= []).push(bar);
  }

  // Stable ordering within each center: lane first, then left
  for (const k of Object.keys(out)) {
    out[k].sort((a, b) => a.topPx - b.topPx || a.leftPx - b.leftPx);
  }

  return out;
}

function assignLanesByCenter(workOrders: WorkOrder[]): Record<string, number> {
  const laneByOrderId: Record<string, number> = {};
  const byCenter: Record<string, WorkOrder[]> = {};

  for (const wo of workOrders) {
    (byCenter[wo.centerId] ??= []).push(wo);
  }

  for (const centerId of Object.keys(byCenter)) {
    const orders = byCenter[centerId]
      .slice()
      .sort(
        (a, b) =>
          toDate((a as any).startDate).getTime() -
          toDate((b as any).startDate).getTime()
      );

    const laneEndMs: number[] = [];
    for (const order of orders) {
      const startMs = toDate((order as any).startDate).getTime();
      const endMs = toDate((order as any).endDate).getTime();

      let lane = laneEndMs.findIndex((laneEnd) => startMs >= laneEnd);
      if (lane === -1) {
        lane = laneEndMs.length;
        laneEndMs.push(endMs);
      } else {
        laneEndMs[lane] = endMs;
      }

      laneByOrderId[order.id] = lane;
    }
  }

  return laneByOrderId;
}

function toDate(value: unknown): Date {
  if (value instanceof Date) return value;
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? new Date(0) : d;
}

function clampPx(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, v);
}

function getSegmentWidth(scale: ViewScale): number {
  switch (scale) {
    case ViewScale.Hour:
      return 80; // Narrower for 24 hours per day
    case ViewScale.Day:
      return 120; // Medium width
    case ViewScale.Week:
      return 200; // Wider for weeks
    case ViewScale.Month:
      return 150; // Default width for month view (days)
    default:
      return 150;
  }
}
