import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssignedWoComponent } from './assigned-wo.component';

describe('AssignedWoComponent', () => {
  let component: AssignedWoComponent;
  let fixture: ComponentFixture<AssignedWoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssignedWoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignedWoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
