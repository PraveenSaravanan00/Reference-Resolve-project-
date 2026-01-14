import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageIdComponent } from './manage-id.component';

describe('ManageIdComponent', () => {
  let component: ManageIdComponent;
  let fixture: ComponentFixture<ManageIdComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ManageIdComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageIdComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
