import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportBugViewComponent } from './report-bug-view.component';

describe('ReportBugViewComponent', () => {
  let component: ReportBugViewComponent;
  let fixture: ComponentFixture<ReportBugViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReportBugViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReportBugViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
