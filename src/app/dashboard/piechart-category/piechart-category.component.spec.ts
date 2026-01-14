import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PiechartCategoryComponent } from './piechart-category.component';

describe('PiechartCategoryComponent', () => {
  let component: PiechartCategoryComponent;
  let fixture: ComponentFixture<PiechartCategoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PiechartCategoryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PiechartCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
