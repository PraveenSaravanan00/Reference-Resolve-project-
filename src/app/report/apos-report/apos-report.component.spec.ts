import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AposReportComponent } from './apos-report.component';

describe('AposReportComponent', () => {
  let component: AposReportComponent;
  let fixture: ComponentFixture<AposReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AposReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AposReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
