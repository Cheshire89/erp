import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'work-orders',
    pathMatch: 'full',
  },
  {
    path: 'work-orders',
    loadChildren: () =>
      import('./work-orders/work-orders.module').then(
        (m) => m.WorkOrdersModule
      ),
  },
];
