import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActiveFseListComponent } from './active-fse-list.component';

describe('ActiveFseListComponent', () => {
  let component: ActiveFseListComponent;
  let fixture: ComponentFixture<ActiveFseListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ActiveFseListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActiveFseListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
