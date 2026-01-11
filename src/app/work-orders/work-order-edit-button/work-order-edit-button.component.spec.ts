import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkOrderEditButtonComponent } from './work-order-edit-button.component';

describe('WorkOrderEditButtonComponent', () => {
  let component: WorkOrderEditButtonComponent;
  let fixture: ComponentFixture<WorkOrderEditButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkOrderEditButtonComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(WorkOrderEditButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
