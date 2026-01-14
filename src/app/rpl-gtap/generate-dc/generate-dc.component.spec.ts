import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GenerateDcComponent } from './generate-dc.component';

describe('GenerateDcComponent', () => {
  let component: GenerateDcComponent;
  let fixture: ComponentFixture<GenerateDcComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GenerateDcComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GenerateDcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
