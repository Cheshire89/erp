import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { WorkOrderActions } from './work-order.actions';
import { WorkOrderService } from './work-order.service';

@Injectable()
export class WorkOrderEffects {
  constructor(
    private actions$: Actions,
    private workOrderService: WorkOrderService
  ) {}

  // Load all work orders
  loadWorkOrders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WorkOrderActions.loadWorkOrders),
      switchMap(() =>
        this.workOrderService.getWorkOrders().pipe(
          map((workOrders) =>
            WorkOrderActions.loadWorkOrdersSuccess({ workOrders })
          ),
          catchError((error) =>
            of(WorkOrderActions.loadWorkOrdersFailure({ error }))
          )
        )
      )
    )
  );

  // Load single work order
  loadWorkOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WorkOrderActions.loadWorkOrder),
      switchMap(({ id }) =>
        this.workOrderService.getWorkOrder(id).pipe(
          map((workOrder) =>
            WorkOrderActions.loadWorkOrderSuccess({ workOrder })
          ),
          catchError((error) =>
            of(WorkOrderActions.loadWorkOrderFailure({ error }))
          )
        )
      )
    )
  );

  // Create work order
  createWorkOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WorkOrderActions.createWorkOrder),
      switchMap(({ workOrder }) =>
        this.workOrderService.createWorkOrder(workOrder).pipe(
          map((workOrder) =>
            WorkOrderActions.createWorkOrderSuccess({ workOrder })
          ),
          catchError((error) =>
            of(WorkOrderActions.createWorkOrderFailure({ error }))
          )
        )
      )
    )
  );

  // Update work order
  updateWorkOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WorkOrderActions.updateWorkOrder),
      switchMap(({ id, changes }) =>
        this.workOrderService.updateWorkOrder(id, changes).pipe(
          map((workOrder) =>
            WorkOrderActions.updateWorkOrderSuccess({ workOrder })
          ),
          catchError((error) =>
            of(WorkOrderActions.updateWorkOrderFailure({ error }))
          )
        )
      )
    )
  );

  // Delete work order
  deleteWorkOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WorkOrderActions.deleteWorkOrder),
      switchMap(({ id }) =>
        this.workOrderService.deleteWorkOrder(id).pipe(
          map(() => WorkOrderActions.deleteWorkOrderSuccess({ id })),
          catchError((error) =>
            of(WorkOrderActions.deleteWorkOrderFailure({ error }))
          )
        )
      )
    )
  );

  // Update work order status
  updateWorkOrderStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WorkOrderActions.updateWorkOrderStatus),
      switchMap(({ id, status }) =>
        this.workOrderService.updateWorkOrderStatus(id, status).pipe(
          map((workOrder) =>
            WorkOrderActions.updateWorkOrderStatusSuccess({ workOrder })
          ),
          catchError((error) =>
            of(WorkOrderActions.updateWorkOrderStatusFailure({ error }))
          )
        )
      )
    )
  );

  // Load work centers
  loadWorkCenters$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WorkOrderActions.loadWorkCenters),
      switchMap(() =>
        this.workOrderService.getCenters().pipe(
          map((centers) =>
            WorkOrderActions.loadWorkCentersSuccess({ centers })
          ),
          catchError((error) =>
            of(WorkOrderActions.loadWorkCentersFailure({ error }))
          )
        )
      )
    )
  );

  // Update center
  updateCenter$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WorkOrderActions.updateCenter),
      switchMap(({ center }) =>
        this.workOrderService.updateCenter(center.id!, center).pipe(
          map((center) => WorkOrderActions.updateCenterSuccess({ center })),
          catchError((error) =>
            of(WorkOrderActions.updateCenterFailure({ error }))
          )
        )
      )
    )
  );

  // Load center work orders
  loadCenterWorkOrders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WorkOrderActions.loadCenterWorkOrders),
      switchMap(({ centerId }) =>
        this.workOrderService.getWorkOrdersByCenterId(centerId).pipe(
          map((workOrders) =>
            WorkOrderActions.loadCenterWorkOrdersSuccess({ workOrders })
          ),
          catchError((error) =>
            of(WorkOrderActions.loadCenterWorkOrdersFailure({ error }))
          )
        )
      )
    )
  );
}
