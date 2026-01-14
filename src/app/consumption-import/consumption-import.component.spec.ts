import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsumptionImportComponent } from './consumption-import.component';

describe('ConsumptionImportComponent', () => {
  let component: ConsumptionImportComponent;
  let fixture: ComponentFixture<ConsumptionImportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConsumptionImportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsumptionImportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
