import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DisplayImagesComponent } from './display-images.component';
import { LayoutService } from 'src/app/layout/layout.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';

describe('DisplayImagesComponent', () => {
  let component: DisplayImagesComponent;
  let fixture: ComponentFixture<DisplayImagesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports:[HttpClientTestingModule],
      declarations: [ DisplayImagesComponent ],
      providers:[LayoutService]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DisplayImagesComponent);
    component = fixture.componentInstance;
    component.caseData = {};
    component.pos = { x: 0, y: 0, top: 0, left: 0 }; // Initialize pos object
    component.container = {
      nativeElement: {
        scrollTop: 0,
        scrollLeft: 0
      }
    };
    component.container = {
      nativeElement: {
        style: {
          overflow: ''
        }
      }
    };
    component.img = {
      nativeElement: {
        style: {
          transform: '',
          cursor: ''
        }
      }
    };
    component.container = {
      nativeElement: {
        scrollLeft: 0,
        scrollTop: 0
      }
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return "by pressing ESC" when reason is ModalDismissReasons.ESC', () => {
    const reason = ModalDismissReasons.ESC;

    const result = component.getDismissReason(reason);

    expect(result).toEqual(this.translateService.instant('by pressing ESC'));
  });

  it('should return "by clicking on a backdrop" when reason is ModalDismissReasons.BACKDROP_CLICK', () => {
    const reason = ModalDismissReasons.BACKDROP_CLICK;

    const result = component.getDismissReason(reason);

    expect(result).toEqual('by clicking on a backdrop');
  });

  it('should return "with: customReason" when reason is a custom reason', () => {
    const reason = 'customReason';

    const result = component.getDismissReason(reason);

    expect(result).toEqual('with: customReason');
  });

  // it('should set styles on mouse leave', () => {
  //   const container = fixture.nativeElement.querySelector('.container');
  //   const img = fixture.nativeElement.querySelector('.img');

  //   container.dispatchEvent(new Event('mouseleave'));

  //   expect(container.style.overflow).toBe('hidden');
  //   expect(img.style.transform).toBe('scale(1)');
  //   expect(img.style.cursor).toBe('zoom-in');
  // });

//   it('should set styles on mouse leave', () => {
//     // Set up the necessary HTML elements
//     fixture.nativeElement.innerHTML = `
//       <div class="container" (mouseleave)="component.onLeave()">
//         <img class="img">
//       </div>
//     `;

//     // Simulate mouse leave event
//     const container = fixture.nativeElement.querySelector('.container');
//     container.dispatchEvent(new Event('mouseleave'));
// component.onLeave()
//     // Assert that styles are set correctly
//     const img = fixture.nativeElement.querySelector('.img');
//     expect(container.style.overflow).toBe('');
//     expect(img.style.transform).toBe('');
//     expect(img.style.cursor).toBe('');
//   });

it('image click', ()=>{
  const index= 100;

  component.imageClick(index)
  expect(component.activeIndex).toEqual(index);
  expect(component.imagePopupFlag).toBeTrue()
})

// it('should not show modal dialog when modalFlag is false', () => {
//   component.modalFlag = false;

//   component.onKeydownHandler({} as KeyboardEvent);

//   expect(component.showModalDialog).not.toHaveBeenCalled();
// });

it('should show modal dialog when modalFlag is true', () => {
  component.modalFlag = true;
  spyOn(component, 'showModalDialog');

  component.onKeydownHandler({} as KeyboardEvent);

  expect(component.showModalDialog).toHaveBeenCalledWith(false);
});

// it('should toggle modalFlag to false when modalFlag is true', () => {
//   // Arrange
//   component.modalFlag = true;

//   // Act
//   component.onKeydownHandler({} as KeyboardEvent);

//   // Assert
//   expect(component.modalFlag).toBe(false);
// });

it('should set scale to 100 when target has class "p-galleria-item-next-icon"', () => {
  const event = {
    target: {
      classList: {
        contains: jasmine.createSpy('contains').and.returnValue(true),
        value: 'p-galleria-item-next-icon'
      }
    }
  };

  component.onClick(event);

  expect(component.scale).toBe(100);
});

it('should call showModalDialog with false when target has class "p-galleria-close" or "p-galleria-close-icon"', () => {
  const event = {
    target: {
      classList: {
        contains: jasmine.createSpy('contains').and.returnValue(false),
        value: 'p-galleria-close'
      }
    }
  };
  spyOn(component, 'showModalDialog');

  component.onClick(event);

  expect(component.showModalDialog).toHaveBeenCalledWith(false);
});

it('should not call showModalDialog when target does not have class "p-galleria-close" or "p-galleria-close-icon"', () => {
  const event = {
    target: {
      classList: {
        contains: jasmine.createSpy('contains').and.returnValue(false),
        value: 'some-other-class'
      }
    }
  };
  spyOn(component, 'showModalDialog');

  component.onClick(event);

  expect(component.showModalDialog).not.toHaveBeenCalled();
});

it('should decrease scale by 10 when scale is greater than or equal to 100', () => {
  component.scale = 100;

  component.zoomOut();

  expect(component.scale).toBe(90);
});

it('should not change scale when scale is less than 100', () => {
  component.scale = 90;

  component.zoomOut();

  expect(component.scale).toBe(90);
});

it('should increase scale by 10 when scale is less than or equal to 200', () => {
  component.scale = 200;

  component.zoomIn();

  expect(component.scale).toBe(210);
});

it('should not change scale when scale is greater than 200', () => {
  component.scale = 210;

  component.zoomIn();

  expect(component.scale).toBe(210);
});

it('should set modalFlag and eventFlag to true and call displayDetails()', () => {
  spyOn(component, 'displayDetails');

  component.showModalDialog(true);

  expect(component.modalFlag).toBe(true);
  expect(component.caseData['eventFlag']).toBe(true);
  expect(component.displayDetails).toHaveBeenCalled();
});

it('should set modalFlag and eventFlag to false and call displayDetails()', () => {
  spyOn(component, 'displayDetails');

  component.showModalDialog(false);

  expect(component.modalFlag).toBe(false);
  expect(component.caseData['eventFlag']).toBe(false);
  expect(component.displayDetails).toHaveBeenCalled();
});

it('should update scrollTop and scrollLeft properties of container element based on mouse coordinates', () => {
  const e = { clientX: 10, clientY: 20 };

  component.mouseMoveHandler(e);

  expect(component.container.nativeElement.scrollTop).toBe(-60);
  expect(component.container.nativeElement.scrollLeft).toBe(-20);
});

// it('should update overflow, transform, and cursor styles when called', () => {
//   // Act
//   component.onLeave();

//   // Assert
//  // expect(component.container.nativeElement.style.overflow).toBe('hidden');
//   expect(component.img.nativeElement.style.transform).toBe('scale(1)');
//   expect(component.img.nativeElement.style.cursor).toBe('zoom-in');
// });

// it('should update overflow style when called', () => {
//   // Act
//   component.onLeave();

//   // Assert
//   expect(component.container.nativeElement.style.overflow).toBe('hidden');
// });
});
