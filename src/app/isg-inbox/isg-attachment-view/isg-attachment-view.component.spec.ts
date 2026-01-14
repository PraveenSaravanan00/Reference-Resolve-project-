import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IsgAttachmentViewComponent } from './isg-attachment-view.component';

describe('IsgAttachmentViewComponent', () => {
  let component: IsgAttachmentViewComponent;
  let fixture: ComponentFixture<IsgAttachmentViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IsgAttachmentViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IsgAttachmentViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
