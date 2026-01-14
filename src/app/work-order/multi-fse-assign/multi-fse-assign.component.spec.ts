import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiFseAssignComponent } from './multi-fse-assign.component';

describe('MultiFseAssignComponent', () => {
  let component: MultiFseAssignComponent;
  let fixture: ComponentFixture<MultiFseAssignComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MultiFseAssignComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultiFseAssignComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
