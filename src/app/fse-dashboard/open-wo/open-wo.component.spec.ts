import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpenWoComponent } from './open-wo.component';

describe('OpenWoComponent', () => {
  let component: OpenWoComponent;
  let fixture: ComponentFixture<OpenWoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OpenWoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpenWoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
