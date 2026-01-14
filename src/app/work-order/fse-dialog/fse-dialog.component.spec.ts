import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FseDialogComponent } from './fse-dialog.component';

describe('FseDialogComponent', () => {
  let component: FseDialogComponent;
  let fixture: ComponentFixture<FseDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FseDialogComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FseDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
