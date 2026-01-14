import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IsgInboxComponent } from './isg-inbox.component';

describe('IsgInboxComponent', () => {
  let component: IsgInboxComponent;
  let fixture: ComponentFixture<IsgInboxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IsgInboxComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IsgInboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
