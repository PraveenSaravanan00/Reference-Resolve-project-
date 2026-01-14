import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuggestFeatureViewComponent } from './suggest-feature-view.component';

describe('SuggestFeatureViewComponent', () => {
  let component: SuggestFeatureViewComponent;
  let fixture: ComponentFixture<SuggestFeatureViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SuggestFeatureViewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SuggestFeatureViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
