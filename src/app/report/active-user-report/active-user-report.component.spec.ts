import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActiveUserReportComponent } from './active-user-report.component';

describe('ActiveUserReportComponent', () => {
  let component: ActiveUserReportComponent;
  let fixture: ComponentFixture<ActiveUserReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ActiveUserReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ActiveUserReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
