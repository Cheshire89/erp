import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkOrderStatusBarComponent } from './work-order-status-bar.component';
import { WorkOrderStatus } from '../store/work-order.models';

describe('WorkOrderStatusBarComponent', () => {
  let component: WorkOrderStatusBarComponent;
  let fixture: ComponentFixture<WorkOrderStatusBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkOrderStatusBarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkOrderStatusBarComponent);
    component = fixture.componentInstance;

    component.bar = {
      trackKey: 'wo-1',
      order: {
        id: 'wo-1',
        title: 'Test Work Order',
        startDate: new Date('2026-01-01T00:00:00Z'),
        endDate: new Date('2026-01-02T00:00:00Z'),
        status: WorkOrderStatus.Open,
        centerId: 'c-1',
      },
      leftPx: 0,
      widthPx: 10,
      topPx: 0,
    };

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
