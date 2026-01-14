import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClosedWoComponent } from './closed-wo.component';

describe('ClosedWoComponent', () => {
  let component: ClosedWoComponent;
  let fixture: ComponentFixture<ClosedWoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ClosedWoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClosedWoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
