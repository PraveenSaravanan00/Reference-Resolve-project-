import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DoaReportComponent } from './doa-report.component';

describe('DoaReportComponent', () => {
  let component: DoaReportComponent;
  let fixture: ComponentFixture<DoaReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DoaReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DoaReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
