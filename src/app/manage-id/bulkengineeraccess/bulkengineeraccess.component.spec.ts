import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkengineeraccessComponent } from './bulkengineeraccess.component';

describe('BulkengineeraccessComponent', () => {
  let component: BulkengineeraccessComponent;
  let fixture: ComponentFixture<BulkengineeraccessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BulkengineeraccessComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BulkengineeraccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
