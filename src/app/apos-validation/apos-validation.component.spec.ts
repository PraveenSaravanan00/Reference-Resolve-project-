import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AposValidationComponent } from './apos-validation.component';

describe('LikeComponent', () => {
  let component: AposValidationComponent;
  let fixture: ComponentFixture<AposValidationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AposValidationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AposValidationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
