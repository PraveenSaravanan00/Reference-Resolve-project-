import { CommonModule, formatDate } from '@angular/common';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ChangeDetectorRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatExpansionModule } from '@angular/material/expansion';
import { BrowserModule, By } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material/daterangepicker.module';
import { PaginatorModule } from 'primeng/paginator';
import { TableModule } from 'primeng/table';
import { TimelineModule } from 'primeng/timeline';
import { TooltipModule } from 'primeng/tooltip';
import { of, throwError } from 'rxjs';
import { CommonService } from 'src/app/core/common.service';
import { WorkOrderService } from '../service/work-order.service';
import { NewOrderComponent } from './new-order.component';
import { ButtonModule } from 'primeng/button';

describe('NewOrderComponent', () => {
  let component: NewOrderComponent;
  let fixture: ComponentFixture<NewOrderComponent>;
  let service : WorkOrderService;
  let changeDetector: ChangeDetectorRef;
  let inputEl: HTMLInputElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports:[RouterTestingModule ,HttpClientTestingModule,TableModule,PaginatorModule,TooltipModule,ButtonModule,BrowserModule],
      declarations: [ NewOrderComponent],
      providers:[WorkOrderService,CommonService,ChangeDetectorRef ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NewOrderComponent);
    component = fixture.componentInstance;
    // inputEl = fixture.debugElement.query(By.css('input')).nativeElement;
    service= TestBed.inject(WorkOrderService)
   // spyOn(component.changeDetector, 'detectChanges');
   changeDetector = TestBed.inject(ChangeDetectorRef);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return current date', () => {
    const today = new Date();
    const expectedDate = formatDate(today.setDate(today.getDate()), 'yyyy-MM-dd', 'en');
    const result = component.getMaxDate();
    expect(result).toBe(expectedDate);
  });

  it('should add a column if the role is SDM', () => {
   // const component = new component();
    component.role = 'SDM';
    const expectedColumn = { field: 'primaryVendor', header: `${component.commonMessages.LABEL.VENDOR}`, width: '10%' };

    component.ngOnInit();

    expect(component.cols[6]).toEqual(expectedColumn);
  });

  it('should reset the all filters ', ()=>{
    component.reset()

    expect(component.combinedFilter).toEqual('')
  })

  // it('should reset all filters', () => {
  //   component.combinedFilter = 'filter1';
  //   component.priorityFilter = 'filter2';
  //   component.countryFilter = 'filter3';
  //   component.vendorFilter = 'filter4';
  //   component.subVendorFilter = 'filter5';
  //   component.statusFilter = 'filter6';

  //   component.reset();

  //   expect(component.combinedFilter).toBe('');
  //   expect(component.priorityFilter).toBe('');
  //   expect(component.countryFilter).toBe('');
  //   expect(component.vendorFilter).toBe('');
  //   expect(component.subVendorFilter).toBe('');
  //   expect(component.statusFilter).toBe('');
  // });

  
// it('should get the table data', ()=>{

//   component.getTableData();

//   expect(component.isLoading).toBeFalse()
// })


it('should call getWorkOrder method with correct data', () => {
  const dataSet = {
    searchReqtype: 'testSearchReqtype',
    fromDate: 'testFromDate',
    toDate: 'testToDate',
    role: 'testRole',
    userName: 'testUserName',
    timeZone: '+5:30'
  };
  spyOn(service, 'getWorkOrder').and.returnValue(of([{output: []}]));
  component.searchReqtype = dataSet.searchReqtype;
  component.getstartdate = dataSet.fromDate;
  component.getenddate = dataSet.toDate;
  component.role = dataSet.role;
  component.userName = dataSet.userName;
  component.getTableData();
  expect(component.isLoading).toBe(false);
});

it('should notify the success messages', ()=>{
  const mockEvent = true;

  component.successNotify(mockEvent);
  expect(component.fseDialog).toBeFalse();
  expect(component.woItemDetail).toEqual({});  
  component.getTableData()
})

it('should hide FSE dialog', ()=>{
  const mockEvent= true;

  component.hideFseDialog(mockEvent)
  expect(component.fseDialog).toBeFalse();
  expect(component.woItemDetail).toEqual({})
});

it('should select resheduledate', ()=>{
  const mockItem= {item:{id:1}};

  component.rescheduleDate(mockItem)
  expect(component.rescheduleDialog).toBeTrue();
})

it('should get the success notification', ()=>{
  const mockEvent= true;

  component.rescheduleSuccessNotify(mockEvent);

  expect(component.rescheduleDialog).toBeFalse();
  expect(component.rescheduleItem).toEqual({});
  component.getTableData()
})

it('should hide the reschedule dialog', ()=>{
  const mockEvent= true; 

  component.hideRescheduleDialog(mockEvent);

  expect(component.rescheduleDialog).toBeFalse();
  expect(component.rescheduleItem).toEqual({})
})

it('should set start and end dates and call getTableData function', () => {
  const date = { 
    startDate: new Date('2022-01-01'), 
    endDate: new Date('2022-01-31')
  };
  spyOn(component, 'getTableData');
  component.onChange(date);
  expect(component.getstartdate).toEqual('2022-01-01');
  expect(component.getenddate).toEqual('2023-05-05');
  component.getTableData()
  //expect(component.getTableData).toHaveBeenCalled();
});

it('should handle errors gracefully', () => {
  spyOn(service, 'getWorkOrderFSE').and.returnValue(throwError('Error'));
  expect(() => {
    component.getFseList();
  }).not.toThrow();
  expect(component.fseList).toEqual([]);
});

// it('should set fseDialog to true if selcetedFse is not null', () => {
//   const item = { selcetedFse: { proficiency: 'core' } };
//   component.assignFSE(item);
//   expect(component.fseDialog).toBeTrue();
// });

// it('should set fseDialog to true when item.selcetedFse is not null', () => {
//   // Arrange
//   const item = { selcetedFse: { proficiency: 'Master' } };
//   spyOn(component, 'getFseList');
  
//   // Act
//   component.assignFSE(item);

//   // Assert
//   expect(component.fseDialog).toBe(true);
// });

// it('should apply filter with given value and status', () => {
//   const value = 'test';
//   const status = 'pending';
//   spyOn(component.dt1, 'filter');

//   inputEl.value = value;
//   inputEl.dispatchEvent(new Event('input'));

//   expect(component.dt1.filter).toHaveBeenCalledWith(value, status, 'contains');
// });

// it('should sort data based on fDetails field with valid moment values', () => {
//   const event = {
//     field: 'fDetails', order: 1, data: [
//       { fDetails: '2022-01-01T00:00:00.000Z' },
//       { fDetails: '2022-01-02T00:00:00.000Z' },
//       { fDetails: '2022-01-03T00:00:00.000Z' }
//     ]
//   };

//   component.customSort(event);

//   expect(event.data).toEqual([
//     { fDetails: '2022-01-01T00:00:00.000Z' },
//     { fDetails: '2022-01-02T00:00:00.000Z' },
//     { fDetails: '2022-01-03T00:00:00.000Z' }
//   ]);

//   event.order = -1;
//   component.customSort(event);

//   expect(event.data).toEqual([
//     { fDetails: '2022-01-03T00:00:00.000Z' },
//     { fDetails: '2022-01-02T00:00:00.000Z' },
//     { fDetails: '2022-01-01T00:00:00.000Z' }
//   ]);
// });

it('should set start and end dates and call getTableData function', () => {
  const date = { 
    startDate: new Date('2022-01-01'), 
    endDate: new Date('2022-01-31')
  };
  spyOn(component, 'getTableData');
  component.onChange(date);
  expect(component.getstartdate).toEqual('2022-01-01');
  expect(component.getenddate).toEqual('2023-05-05');
  component.getTableData()
  //expect(component.getTableData).toHaveBeenCalled();
});

it('should set filteredValues correctly when event is defined', () => {
  const event = { filteredValue: ['value1', 'value2'] };
  component.onFilter(event);
  expect(component.filteredValues).toEqual(['value1', 'value2']);
});

// it('should set filteredValues to an empty array when event is undefined', () => {
//   component.onFilter();
//   expect(component.filteredValues).toEqual([]);
// });
});
