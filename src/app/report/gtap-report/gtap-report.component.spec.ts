import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GtapReportComponent } from './gtap-report.component';

describe('GtapReportComponent', () => {
  let component: GtapReportComponent;
  let fixture: ComponentFixture<GtapReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GtapReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GtapReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
