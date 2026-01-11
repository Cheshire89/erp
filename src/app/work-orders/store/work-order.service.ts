import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  WorkOrder,
  WorkOrderCenter,
  WorkOrderStatus,
} from './work-order.models';

@Injectable({
  providedIn: 'root',
})
export class WorkOrderService {
  private readonly apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  // Work Order endpoints
  getWorkOrders(): Observable<WorkOrder[]> {
    return this.http.get<WorkOrder[]>(`${this.apiUrl}/workOrders`);
  }

  getWorkOrdersByCenterId(centerId: string): Observable<WorkOrder[]> {
    const params = new HttpParams().set('centerId', centerId);
    return this.http.get<WorkOrder[]>(`${this.apiUrl}/workOrders`, { params });
  }

  getWorkOrder(id: string): Observable<WorkOrder> {
    return this.http.get<WorkOrder>(`${this.apiUrl}/workOrders/${id}`);
  }

  createWorkOrder(workOrder: Omit<WorkOrder, 'id'>): Observable<WorkOrder> {
    return this.http.post<WorkOrder>(`${this.apiUrl}/workOrders`, workOrder);
  }

  updateWorkOrder(
    id: string,
    workOrder: Partial<WorkOrder>
  ): Observable<WorkOrder> {
    return this.http.patch<WorkOrder>(
      `${this.apiUrl}/workOrders/${id}`,
      workOrder
    );
  }

  updateWorkOrderStatus(
    id: string,
    status: WorkOrderStatus
  ): Observable<WorkOrder> {
    return this.http.patch<WorkOrder>(`${this.apiUrl}/workOrders/${id}`, {
      status,
    });
  }

  deleteWorkOrder(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/workOrders/${id}`);
  }

  // Center endpoints
  getCenters(): Observable<WorkOrderCenter[]> {
    return this.http.get<WorkOrderCenter[]>(`${this.apiUrl}/centers`);
  }

  getCenter(id: string): Observable<WorkOrderCenter> {
    return this.http.get<WorkOrderCenter>(`${this.apiUrl}/centers/${id}`);
  }

  updateCenter(
    id: string,
    center: Partial<WorkOrderCenter>
  ): Observable<WorkOrderCenter> {
    return this.http.patch<WorkOrderCenter>(
      `${this.apiUrl}/centers/${id}`,
      center
    );
  }
}
