import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RtvReportComponent } from './rtv-report.component';

describe('RtvReportComponent', () => {
  let component: RtvReportComponent;
  let fixture: ComponentFixture<RtvReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RtvReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RtvReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
