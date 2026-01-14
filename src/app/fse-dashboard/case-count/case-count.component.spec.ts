import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CaseCountComponent } from './case-count.component';

describe('CaseCountComponent', () => {
  let component: CaseCountComponent;
  let fixture: ComponentFixture<CaseCountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CaseCountComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CaseCountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
