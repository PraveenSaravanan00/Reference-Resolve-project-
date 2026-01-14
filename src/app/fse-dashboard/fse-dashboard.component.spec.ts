import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FseDashboardComponent } from './fse-dashboard.component';

describe('FseDashboardComponent', () => {
  let component: FseDashboardComponent;
  let fixture: ComponentFixture<FseDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FseDashboardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FseDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
