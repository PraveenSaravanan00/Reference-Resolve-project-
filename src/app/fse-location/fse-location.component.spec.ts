import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FseLocationComponent } from './fse-location.component';

describe('FseLocationComponent', () => {
  let component: FseLocationComponent;
  let fixture: ComponentFixture<FseLocationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FseLocationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FseLocationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
