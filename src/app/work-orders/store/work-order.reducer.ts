import {
  createFeatureSelector,
  createReducer,
  createSelector,
  on,
} from '@ngrx/store';
import {
  WORK_ORDER_FEATURE_KEY,
  WorkOrder,
  WorkOrderState,
  WorkOrderSegment,
} from './work-order.models';
import { createEntityAdapter, EntityAdapter } from '@ngrx/entity';
import { WorkOrderActions } from './work-order.actions';
import { ViewScale } from '../../models';

export const adapter: EntityAdapter<WorkOrder> =
  createEntityAdapter<WorkOrder>();

const initialState: WorkOrderState = adapter.getInitialState({
  scale: ViewScale.Month,
  center: null,
  centers: [],
  error: null,
  status: 'idle',
  centerStatus: 'idle',
  centersStatus: 'idle',
  entitiesStatus: 'idle',
});

export const workOrderReducer = createReducer(
  initialState,

  // Load all work orders
  on(WorkOrderActions.loadWorkOrders, (state) => ({
    ...state,
    entitiesStatus: 'loading' as const,
    error: null,
  })),
  on(WorkOrderActions.loadWorkOrdersSuccess, (state, { workOrders }) =>
    adapter.setAll(workOrders, {
      ...state,
      entitiesStatus: 'idle' as const,
      error: null,
    })
  ),

  // Load single work order
  on(WorkOrderActions.loadWorkOrder, (state) => ({
    ...state,
    entitiesStatus: 'loading' as const,
    error: null,
  })),
  on(WorkOrderActions.loadWorkOrderSuccess, (state, { workOrder }) =>
    adapter.upsertOne(workOrder, {
      ...state,
      entitiesStatus: 'idle' as const,
      error: null,
    })
  ),

  // Create work order
  on(WorkOrderActions.createWorkOrder, (state) => ({
    ...state,
    entitiesStatus: 'loading' as const,
    error: null,
  })),
  on(WorkOrderActions.createWorkOrderSuccess, (state, { workOrder }) =>
    adapter.addOne(workOrder, {
      ...state,
      entitiesStatus: 'idle' as const,
      error: null,
    })
  ),

  // Update work order
  on(WorkOrderActions.updateWorkOrder, (state) => ({
    ...state,
    entitiesStatus: 'loading' as const,
    error: null,
  })),

  on(WorkOrderActions.updateWorkOrderSuccess, (state, { workOrder }) =>
    adapter.updateOne(
      { id: workOrder.id, changes: workOrder },
      {
        ...state,
        entitiesStatus: 'idle' as const,
        error: null,
      }
    )
  ),

  // Delete work order
  on(WorkOrderActions.deleteWorkOrder, (state) => ({
    ...state,
    entitiesStatus: 'loading' as const,
    error: null,
  })),
  on(WorkOrderActions.deleteWorkOrderSuccess, (state, { id }) =>
    adapter.removeOne(id, {
      ...state,
      entitiesStatus: 'idle' as const,
      error: null,
    })
  ),

  // Update work order status
  on(WorkOrderActions.updateWorkOrderStatus, (state) => ({
    ...state,
    entitiesStatus: 'loading' as const,
    error: null,
  })),
  on(WorkOrderActions.updateWorkOrderStatusSuccess, (state, { workOrder }) =>
    adapter.updateOne(
      { id: workOrder.id, changes: { status: workOrder.status } },
      {
        ...state,
        entitiesStatus: 'idle' as const,
        error: null,
      }
    )
  ),

  // Center operations
  on(WorkOrderActions.loadWorkCenters, (state) => ({
    ...state,
    centersStatus: 'loading' as const,
    error: null,
  })),
  on(WorkOrderActions.loadWorkCentersSuccess, (state, { centers }) => ({
    ...state,
    centers,
    centersStatus: 'idle' as const,
    error: null,
  })),

  on(WorkOrderActions.updateCenter, (state) => ({
    ...state,
    centerStatus: 'loading' as const,
  })),
  on(WorkOrderActions.updateCenterSuccess, (state, { center }) => ({
    ...state,
    center,
    centerStatus: 'idle' as const,
  })),

  on(WorkOrderActions.loadCenterWorkOrders, (state) => ({
    ...state,
    centerStatus: 'loading' as const,
    entitiesStatus: 'loading' as const,
  })),
  on(WorkOrderActions.loadCenterWorkOrdersSuccess, (state, { workOrders }) =>
    adapter.setAll(workOrders, {
      ...state,
      centerStatus: 'idle' as const,
      entitiesStatus: 'idle' as const,
    })
  ),

  // Entity failure handlers
  on(
    WorkOrderActions.loadWorkOrdersFailure,
    WorkOrderActions.loadWorkOrderFailure,
    WorkOrderActions.createWorkOrderFailure,
    WorkOrderActions.updateWorkOrderFailure,
    WorkOrderActions.deleteWorkOrderFailure,
    WorkOrderActions.updateWorkOrderStatusFailure,
    (state, { error }) => ({
      ...state,
      entitiesStatus: 'error' as const,
      error,
    })
  ),

  // Center failure handlers
  on(WorkOrderActions.loadWorkCentersFailure, (state, { error }) => ({
    ...state,
    centersStatus: 'error' as const,
    error,
  })),

  on(
    WorkOrderActions.updateCenterFailure,
    WorkOrderActions.loadCenterWorkOrdersFailure,
    (state, { error }) => ({
      ...state,
      centerStatus: 'error' as const,
      error,
    })
  ),

  // UI state management
  on(WorkOrderActions.setScale, (state, { scale }) => ({
    ...state,
    scale,
  })),
  on(WorkOrderActions.setCenter, (state, { center }) => ({
    ...state,
    center,
  })),
  on(WorkOrderActions.clearError, (state) => ({
    ...state,
    error: null,
  })),
  on(WorkOrderActions.resetState, () => initialState)
);

export const getWorkOrderState = createFeatureSelector<WorkOrderState>(
  WORK_ORDER_FEATURE_KEY
);

export const { selectAll, selectEntities, selectIds, selectTotal } =
  adapter.getSelectors(getWorkOrderState);

export const selectCenter = createSelector(
  getWorkOrderState,
  (state) => state.center
);

export const selectCenters = createSelector(
  getWorkOrderState,
  (state) => state.centers
);

export const selectWorkOrders = createSelector(
  selectAll,
  (workOrders) => workOrders
);

export const selectCentersStatus = createSelector(
  getWorkOrderState,
  (state) => state.centersStatus
);

// Simplify
export const selectScale = createSelector(getWorkOrderState, (s) => s.scale);

export const selectMonthAnchor = createSelector(getWorkOrderState, (s) => {
  return new Date().toISOString();
});

export const selectWorkSegments = createSelector(
  selectScale,
  selectMonthAnchor,
  (scale, monthAnchorIso): WorkOrderSegment[] => {
    const anchor = new Date(monthAnchorIso);
    return buildWorkSegmentsForMonth(scale, anchor);
  }
);

/** PURE + deterministic: given scale + month, always returns the same segments */
function buildWorkSegmentsForMonth(
  scale: ViewScale,
  anchor: Date
): WorkOrderSegment[] {
  const monthStart = startOfMonth(anchor);
  const monthEndExclusive = addMonths(monthStart, 1);

  switch (scale) {
    case ViewScale.Month:
      return eachDay(monthStart, monthEndExclusive).map((d) => ({
        key: formatKey(d), // "2026-12-01"
        label: formatMD(d), // "12/1"
        startIso: d.toISOString(),
        endIso: addDays(d, 1).toISOString(),
      }));

    case ViewScale.Hour:
      return eachDay(monthStart, monthEndExclusive).flatMap((day) =>
        Array.from({ length: 24 }, (_, h) => {
          const start = setHour(day, h);
          const end = addHours(start, 1);
          return {
            key: `${formatKey(day)}T${pad2(h)}`, // "2026-12-01T00"
            label: `${formatMD(day)}:${pad2(h)}:00`, // "12/1:00:00"
            startIso: start.toISOString(),
            endIso: end.toISOString(),
          } satisfies WorkOrderSegment;
        })
      );

    case ViewScale.Day:
      // If your "Day" scale means "days of the month" (like Month but maybe different rendering)
      return eachDay(monthStart, monthEndExclusive).map((d) => ({
        key: formatKey(d),
        label: formatMD(d),
        startIso: d.toISOString(),
        endIso: addDays(d, 1).toISOString(),
      }));

    case ViewScale.Week:
      // Weeks that intersect the month (Monday-based; adjust if you need Sunday)
      return eachWeekStartsOnMonday(monthStart, monthEndExclusive).map(
        (weekStart) => {
          const weekEnd = addDays(weekStart, 7);
          // clamp to month range if you want
          const start = weekStart < monthStart ? monthStart : weekStart;
          const end = weekEnd > monthEndExclusive ? monthEndExclusive : weekEnd;

          return {
            key: `wk-${formatKey(weekStart)}`,
            label: `${formatMD(start)} - ${formatMD(addDays(end, -1))}`,
            startIso: start.toISOString(),
            endIso: end.toISOString(),
          };
        }
      );

    default:
      return [];
  }
}

/* ---------------- helpers (no deps) ---------------- */

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
}

function addMonths(d: Date, months: number): Date {
  return new Date(
    d.getFullYear(),
    d.getMonth() + months,
    d.getDate(),
    d.getHours(),
    d.getMinutes(),
    d.getSeconds(),
    d.getMilliseconds()
  );
}

function addDays(d: Date, days: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + days);
  return x;
}

function addHours(d: Date, hours: number): Date {
  const x = new Date(d);
  x.setHours(x.getHours() + hours);
  return x;
}

function setHour(day: Date, hour: number): Date {
  return new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    hour,
    0,
    0,
    0
  );
}

function eachDay(start: Date, endExclusive: Date): Date[] {
  const out: Date[] = [];
  for (let d = new Date(start); d < endExclusive; d = addDays(d, 1))
    out.push(d);
  return out;
}

// Monday-based week starts; change logic if you need Sunday-based weeks
function eachWeekStartsOnMonday(
  monthStart: Date,
  monthEndExclusive: Date
): Date[] {
  const out: Date[] = [];

  // find Monday on/before monthStart
  const start = new Date(monthStart);
  const day = start.getDay(); // 0 Sun ... 6 Sat
  const diffToMonday = (day + 6) % 7; // Monday=0
  const firstMonday = addDays(start, -diffToMonday);

  for (let d = firstMonday; d < monthEndExclusive; d = addDays(d, 7))
    out.push(d);
  return out;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatMD(d: Date): string {
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function formatKey(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
