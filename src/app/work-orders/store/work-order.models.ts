import { EntityState } from '@ngrx/entity';
import { LoadingStatus, ViewScale } from '../../models';

export const WORK_ORDER_FEATURE_KEY = 'workOrders';

export enum WorkOrderStatus {
  Open = 'open',
  InProgress = 'in progress',
  Complete = 'complete',
  Blocked = 'blocked',
}

export type WorkOrder = {
  id: string;
  title: string;
  startDate: Date;
  endDate: Date;
  status: WorkOrderStatus;
  centerId: string;
};

export type WorkOrderCenter = {
  id: string;
  name: string;
  error: string | null;
};

export interface WorkOrderState extends EntityState<WorkOrder> {
  scale: ViewScale;
  center: WorkOrderCenter | null;
  centers: WorkOrderCenter[];
  error: any;
  status: LoadingStatus;
  centerStatus: LoadingStatus;
  centersStatus: LoadingStatus;
  entitiesStatus: LoadingStatus;
}

export type WorkOrderSegment = {
  key: string;
  label: string;
  startIso: string;
  endIso: string;
};
