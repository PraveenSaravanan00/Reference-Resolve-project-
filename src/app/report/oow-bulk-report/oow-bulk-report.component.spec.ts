import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OowBulkReportComponent } from './oow-bulk-report.component';

describe('OowBulkReportComponent', () => {
  let component: OowBulkReportComponent;
  let fixture: ComponentFixture<OowBulkReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OowBulkReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OowBulkReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
