import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HighchartDoaComponent } from './highchart-doa.component';

describe('HighchartDoaComponent', () => {
  let component: HighchartDoaComponent;
  let fixture: ComponentFixture<HighchartDoaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HighchartDoaComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HighchartDoaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
