import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SbomReportComponent } from './sbom-report.component';

describe('SbomReportComponent', () => {
  let component: SbomReportComponent;
  let fixture: ComponentFixture<SbomReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SbomReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SbomReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
