import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PostPreUsageReportComponent } from './post-pre-usage-report.component';

describe('PostPreUsageReportComponent', () => {
  let component: PostPreUsageReportComponent;
  let fixture: ComponentFixture<PostPreUsageReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PostPreUsageReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PostPreUsageReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
