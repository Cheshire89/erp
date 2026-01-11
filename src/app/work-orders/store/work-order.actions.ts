import { createActionGroup, emptyProps, props } from '@ngrx/store';

import {
  WORK_ORDER_FEATURE_KEY,
  WorkOrder,
  WorkOrderCenter,
  WorkOrderStatus,
} from './work-order.models';
import { ViewScale } from '../../models';

export const WorkOrderActions = createActionGroup({
  source: WORK_ORDER_FEATURE_KEY,
  events: {
    // Load all work orders
    'Load Work Orders': emptyProps(),
    'Load Work Orders Success': props<{ workOrders: WorkOrder[] }>(),
    'Load Work Orders Failure': props<{ error: any }>(),

    // Load single work order
    'Load Work Order': props<{ id: string }>(),
    'Load Work Order Success': props<{ workOrder: WorkOrder }>(),
    'Load Work Order Failure': props<{ error: any }>(),

    // Create work order
    'Create Work Order': props<{ workOrder: Omit<WorkOrder, 'id'> }>(),
    'Create Work Order Success': props<{ workOrder: WorkOrder }>(),
    'Create Work Order Failure': props<{ error: any }>(),

    // Update work order
    'Update Work Order': props<{ id: string; changes: Partial<WorkOrder> }>(),
    'Update Work Order Success': props<{ workOrder: WorkOrder }>(),
    'Update Work Order Failure': props<{ error: any }>(),

    // Delete work order
    'Delete Work Order': props<{ id: string }>(),
    'Delete Work Order Success': props<{ id: string }>(),
    'Delete Work Order Failure': props<{ error: any }>(),

    // Status updates
    'Update Work Order Status': props<{
      id: string;
      status: WorkOrderStatus;
    }>(),
    'Update Work Order Status Success': props<{ workOrder: WorkOrder }>(),
    'Update Work Order Status Failure': props<{ error: any }>(),

    // Center operations
    'Load Work Centers': emptyProps(),
    'Load Work Centers Success': props<{ centers: WorkOrderCenter[] }>(),
    'Load Work Centers Failure': props<{ error: any }>(),

    'Update Center': props<{ center: Partial<WorkOrderCenter> }>(),
    'Update Center Success': props<{ center: WorkOrderCenter }>(),
    'Update Center Failure': props<{ error: any }>(),

    'Load Center Work Orders': props<{ centerId: string }>(),
    'Load Center Work Orders Success': props<{ workOrders: WorkOrder[] }>(),
    'Load Center Work Orders Failure': props<{ error: any }>(),

    // UI state management
    'Set Scale': props<{ scale: ViewScale }>(),
    'Set Center': props<{ center: WorkOrderCenter }>(),
    'Reset State': emptyProps(),
    'Clear Error': emptyProps(),
  },
});
