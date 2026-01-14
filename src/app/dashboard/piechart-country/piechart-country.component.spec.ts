import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PiechartCountryComponent } from './piechart-country.component';

describe('PiechartCountryComponent', () => {
  let component: PiechartCountryComponent;
  let fixture: ComponentFixture<PiechartCountryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PiechartCountryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PiechartCountryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
