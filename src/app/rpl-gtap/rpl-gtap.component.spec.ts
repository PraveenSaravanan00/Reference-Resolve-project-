import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RplGtapComponent } from './rpl-gtap.component';

describe('RplGtapComponent', () => {
  let component: RplGtapComponent;
  let fixture: ComponentFixture<RplGtapComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RplGtapComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RplGtapComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
