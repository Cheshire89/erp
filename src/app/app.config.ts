import { ApplicationConfig, isDevMode } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideEffects } from '@ngrx/effects';
import { provideHttpClient } from '@angular/common/http';
import { workOrderReducer } from './work-orders/store/work-order.reducer';
import { WorkOrderEffects } from './work-orders/store/work-order.effects';
import { WORK_ORDER_FEATURE_KEY } from './work-orders/store/work-order.models';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideStore({
      [WORK_ORDER_FEATURE_KEY]: workOrderReducer,
    }),
    provideStoreDevtools({ maxAge: 25, logOnly: !isDevMode() }),
    provideAnimationsAsync(),
    provideEffects([WorkOrderEffects]),
    provideHttpClient(),
  ],
};
