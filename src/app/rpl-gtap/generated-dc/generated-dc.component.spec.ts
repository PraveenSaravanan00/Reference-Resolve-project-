import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GeneratedDcComponent } from './generated-dc.component';

describe('GeneratedDcComponent', () => {
  let component: GeneratedDcComponent;
  let fixture: ComponentFixture<GeneratedDcComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GeneratedDcComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GeneratedDcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
