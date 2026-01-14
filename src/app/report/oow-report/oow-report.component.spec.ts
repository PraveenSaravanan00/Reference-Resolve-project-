import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OowReportComponent } from './oow-report.component';

describe('OowReportComponent', () => {
  let component: OowReportComponent;
  let fixture: ComponentFixture<OowReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OowReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OowReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
