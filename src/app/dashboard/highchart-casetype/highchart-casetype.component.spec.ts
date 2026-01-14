import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HighchartCasetypeComponent } from './highchart-casetype.component';

describe('HighchartCasetypeComponent', () => {
  let component: HighchartCasetypeComponent;
  let fixture: ComponentFixture<HighchartCasetypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HighchartCasetypeComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HighchartCasetypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
