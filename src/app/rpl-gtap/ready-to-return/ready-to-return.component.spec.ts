import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReadyToReturnComponent } from './ready-to-return.component';

describe('ReadyToReturnComponent', () => {
  let component: ReadyToReturnComponent;
  let fixture: ComponentFixture<ReadyToReturnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReadyToReturnComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReadyToReturnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
