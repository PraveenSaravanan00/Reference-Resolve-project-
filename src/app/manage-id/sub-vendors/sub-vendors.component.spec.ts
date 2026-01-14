import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubVendorsComponent } from './sub-vendors.component';

describe('SubVendorsComponent', () => {
  let component: SubVendorsComponent;
  let fixture: ComponentFixture<SubVendorsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SubVendorsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SubVendorsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
