import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GtapDashboardComponent } from './gtap-dashboard.component';

describe('GtapDashboardComponent', () => {
  let component: GtapDashboardComponent;
  let fixture: ComponentFixture<GtapDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GtapDashboardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GtapDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
