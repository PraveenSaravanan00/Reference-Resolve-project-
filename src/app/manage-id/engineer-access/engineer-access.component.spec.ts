import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EngineerAccessComponent } from './engineer-access.component';

describe('EngineerAccessComponent', () => {
  let component: EngineerAccessComponent;
  let fixture: ComponentFixture<EngineerAccessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EngineerAccessComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EngineerAccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
