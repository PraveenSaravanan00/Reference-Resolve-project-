import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MsnApprovalListComponent } from './msn-approval-list.component';

describe('MsnApprovalListComponent', () => {
  let component: MsnApprovalListComponent;
  let fixture: ComponentFixture<MsnApprovalListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MsnApprovalListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MsnApprovalListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
