import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmeaIbmActiveUserReportComponent } from './emea-ibm-active-user-report.component';

describe('EmeaIbmActiveUserReportComponent', () => {
  let component: EmeaIbmActiveUserReportComponent;
  let fixture: ComponentFixture<EmeaIbmActiveUserReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmeaIbmActiveUserReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EmeaIbmActiveUserReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
