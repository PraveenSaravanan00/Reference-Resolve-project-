import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgspDetailsComponent } from './ngsp-details.component';

describe('NgspDetailsComponent', () => {
  let component: NgspDetailsComponent;
  let fixture: ComponentFixture<NgspDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NgspDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NgspDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
