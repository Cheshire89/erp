import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { provideMockStore } from '@ngrx/store/testing';

import { WorkOrderEditComponent } from './work-order-edit.component';

describe('WorkOrderEditComponent', () => {
  let component: WorkOrderEditComponent;
  let fixture: ComponentFixture<WorkOrderEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkOrderEditComponent],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: { type: 'right', order: null } },
        {
          provide: MatDialogRef,
          useValue: { close: jasmine.createSpy('close') },
        },
        provideMockStore({
          initialState: {
            workOrders: {
              ids: [],
              entities: {},
              scale: 'month',
              center: null,
              centers: [],
              error: null,
              status: 'idle',
              centerStatus: 'idle',
              centersStatus: 'idle',
              entitiesStatus: 'idle',
            },
          },
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkOrderEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
