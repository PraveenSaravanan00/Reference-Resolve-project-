import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GtapDetailsComponent } from './gtap-details.component';

describe('GtapDetailsComponent', () => {
  let component: GtapDetailsComponent;
  let fixture: ComponentFixture<GtapDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GtapDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GtapDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
