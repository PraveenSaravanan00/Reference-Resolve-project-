import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RescheduleConfirmationComponent } from './reschedule-confirmation.component';

describe('RescheduleConfirmationComponent', () => {
  let component: RescheduleConfirmationComponent;
  let fixture: ComponentFixture<RescheduleConfirmationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RescheduleConfirmationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RescheduleConfirmationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
