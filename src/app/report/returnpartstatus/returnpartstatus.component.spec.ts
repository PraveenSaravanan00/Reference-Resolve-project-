import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReturnpartstatusComponent } from './returnpartstatus.component';

describe('ReturnpartstatusComponent', () => {
  let component: ReturnpartstatusComponent;
  let fixture: ComponentFixture<ReturnpartstatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReturnpartstatusComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ReturnpartstatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
