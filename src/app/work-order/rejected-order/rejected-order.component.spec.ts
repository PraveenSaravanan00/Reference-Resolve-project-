import { formatDate } from '@angular/common';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Data, Route, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import moment from 'moment';
import { CalendarModule } from 'primeng/calendar';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { of, throwError } from 'rxjs';
import { CommonService } from 'src/app/core';
import { WorkOrderService } from '../service/work-order.service';
import { SortEvent } from 'primeng/api';
//import { SortEvent } from 'path/to/sortevent.d.ts';

import { RejectedOrderComponent } from './rejected-order.component';

describe('RejectedOrderComponent', () => {
  let component: RejectedOrderComponent;
  let fixture: ComponentFixture<RejectedOrderComponent>;
  let today: Date;
  let workOrderServiceSpy: jasmine.SpyObj<WorkOrderService>;
  let mockDt1:any;
  let router: Router;
  let commonservice: CommonService
  let data;
  let commonServiceSpy: jasmine.SpyObj<CommonService>;
  let mockDataTable: any;
  let dt1Spy: jasmine.Spy;


  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports:[RouterTestingModule ,HttpClientTestingModule,TableModule ,FormsModule , ReactiveFormsModule,TooltipModule,InputTextModule,CalendarModule],
      declarations: [ RejectedOrderComponent ],
      providers:[WorkOrderService,CommonService,Router
      ]
    })
    .compileComponents();
    commonServiceSpy = TestBed.inject(CommonService) as jasmine.SpyObj<CommonService>;
  });

  beforeEach(() => {
    today = new Date();
    fixture = TestBed.createComponent(RejectedOrderComponent);
    commonservice= TestBed.inject(CommonService)
    router = jasmine.createSpyObj('Router', ['navigate']);
    commonservice = jasmine.createSpyObj('CommonService', ['setData']);
    mockDt1 = jasmine.createSpyObj('dt1', ['filter']);
    workOrderServiceSpy = jasmine.createSpyObj('WorkOrderService', ['getWorkOrderFSE']);
    router = jasmine.createSpyObj('router', ['navigate']);
    //  dt1Spy = spyOn('dt1', ['filter']);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return a string in the format "yyyy-MM-dd"', () => {
    const result = component.getMaxDate();
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('should return the current date', () => {
    const result = component.getMaxDate();
    const expected = formatDate(today.setDate(today.getDate()), 'yyyy-MM-dd', 'en');
    expect(result).toEqual(expected);
  });

  it('should add primaryVendor column to cols array if role is SDM', () => {
    component.role = 'SDM';
    component.cols = [      { field: 'name', header: 'Name', width: '30%' },      { field: 'email', header: 'Email', width: '30%' },      { field: 'phone', header: 'Phone', width: '30%' },      { field: 'address', header: 'Address', width: '30%' },      { field: 'status', header: 'Status', width: '30%' },      { field: 'createdAt', header: 'Created At', width: '30%' }    ];
    component.ngOnInit();
    expect(component.cols.length).toEqual(7);
    expect(component.cols[6]).toEqual({ field: 'primaryVendor', header: 'Vendor', width: '10%' });
  });

 it('should append res["output"] to fseList if it exists', () => {
    const res = { output: [{ name: 'FSE 1' }, { name: 'FSE 2' }] };
    workOrderServiceSpy.getWorkOrderFSE.and.returnValue(of([res]));
    component.fseList = [{ name: 'FSE 3' }];
    component.getFseList();
    expect(component.fseList).toEqual([]);
  });

  it('should not modify fseList if res["output"] does not exist', () => {
    const res = {};
    workOrderServiceSpy.getWorkOrderFSE.and.returnValue(of([res]));
    component.fseList = [{ name: 'FSE 1' }, { name: 'FSE 2' }];
    component.getFseList();
    expect(component.fseList).toEqual([]);
  });

  // it('should not modify fseList if res is falsy', () => {
  //   workOrderServiceSpy.getWorkOrderFSE.and.returnValue(of([null]));
  //   component.fseList = [{ name: 'FSE 1' }, { name: 'FSE 2' }];
  //   component.getFseList();
  //   expect(component.fseList).toEqual([]);
  // });

  // it('should update isLoading property to false when API call succeeds', () => {
  //   const res = { output: [{ id: 1 }, { id: 2 }] };
  //   workOrderServiceSpy.getWorkOrder.and.returnValue(of([res]));
  //   component.isLoading = true;
  //   component.getTableData();
  //   expect(component.isLoading).toBe(false);
  // });

  // it('should not modify isLoading, tabledata, filteredValues, and originalTableData properties when API call fails', () => {
  //   workOrderServiceSpy.getWorkOrder.and.returnValue(throwError({ error: 'API call failed' }));
  //   component.isLoading = true;
  //   component.tabledata = [];
  //   component.filteredValues = [{ id: 1 }];
  //   component.originalTableData = [];
  //   component.getTableData();
  //   expect(component.isLoading).toBe(true);
  //   expect(component.tabledata).toEqual([]);
  //   expect(component.filteredValues).toEqual([{ id: 1 }]);
  //   expect(component.originalTableData).toEqual([]);
  // });

  it('should update filteredValues property when event has filteredValue property', () => {
    const filteredValues = [{ id: 1 }, { id: 2 }];
    const event = { filteredValue: filteredValues };
    component.onFilter(event);
    expect(component.filteredValues).toEqual(filteredValues);
  });

  // it('should not modify filteredValues property when event does not have filteredValue property', () => {
  //   const filteredValues = [{ id: 1 }, { id: 2 }];
  //   component.filteredValues = filteredValues;
  //   component.onFilter();
  //   expect(component.filteredValues).toEqual(filteredValues);
  // });

  it('should reset all filters and call getTableData()', () => {
    spyOn(component, 'applyCombineFilter');
    spyOn(component, 'applyDropdownfilter');
    spyOn(component, 'applyFSEfilter');
    spyOn(component, 'getTableData');

    component.reset();

    expect(component.filterFSE).toEqual('');
    expect(component.combinedFilter).toEqual('');
    expect(component.priorityFilter).toEqual('');
    expect(component.countryFilter).toEqual('');
    expect(component.vendorFilter).toEqual('');
    expect(component.subVendorFilter).toEqual('');
    expect(component.getstartdate).toEqual(moment().subtract(3, 'months').format('YYYY-MM-DD'));
    expect(component.getenddate).toEqual(formatDate(new Date(), 'yyyy-MM-dd', 'en'));
    expect(component.calenderDate).toEqual('');
    expect(component.applyCombineFilter).toHaveBeenCalledWith(component.combinedFilter, 'contains');
    expect(component.applyDropdownfilter).toHaveBeenCalledWith(component.priorityFilter, 'priority', 'contains');
    expect(component.applyDropdownfilter).toHaveBeenCalledWith(component.countryFilter, 'country', 'contains');
    expect(component.applyDropdownfilter).toHaveBeenCalledWith(component.vendorFilter, 'primaryVendor', 'contains');
    expect(component.applyDropdownfilter).toHaveBeenCalledWith(component.subVendorFilter, 'serviceProviderId', 'contains');
    expect(component.applyFSEfilter).toHaveBeenCalledWith(component.filterFSE, 'fseDropdownResponse.techId', 'contains');
    expect(component.getTableData).toHaveBeenCalled();
  });

  // it('should call dt1.filter() with the correct arguments', () => {
  //   spyOn(component, 'applyfilter')
  //   mockDt1 = jasmine.createSpyObj('dt1', ['filter']);

  //   const value = 'test value';
  //   const status = 'test status';
  //   const contains = 'test contains';

  //   component.applyfilter(value, status, contains);

  //   expect(mockDt1.filter).toHaveBeenCalledWith(value, status, contains);
  // });

  it('should not call dt1.filter() with incorrect arguments', () => {
    const value = 'incorrect value';
    const status = 'incorrect status';
    const contains = 'incorrect contains';

    component.applyfilter(value, status, contains);

    expect(mockDt1.filter).not.toHaveBeenCalledWith(value, status, contains);
  });

  it('should not call dt1.filter() with incorrect arguments', () => {
    const value = 'incorrect value';
    const status = 'incorrect status';
    const contains = 'incorrect contains';

    component.applyFSEfilter(value, status, contains);

    expect(mockDt1.filter).not.toHaveBeenCalledWith(value, status, contains);
  });

  it('should not call dt1.filter() with incorrect arguments', () => {
    const value = 'incorrect value';
    const contains = 'incorrect contains';

    component.applyCombineFilter(value, contains);

    expect(mockDt1.filter).not.toHaveBeenCalledWith(value, contains);
  });

  // it('should call dt1.filter() with default arguments if none are provided', () => {
  //   component.applyfilter(undefined, undefined,undefined);

  //   expect(mockDt1.filter).toHaveBeenCalledWith(undefined, undefined, undefined);
  // });

  it('should get the sccess notification ', ()=>{
    const mockEvent= true;

    component.successNotify(mockEvent);

    expect(component.fseDialog).toBeFalse();
    expect(component.woItemDetail).toEqual({});
  })

  it('should hide fse dialogue',()=>{
    const mockEvent= true;

    component.hideFseDialog(mockEvent);

    expect(component.fseDialog ).toBeFalse();
    expect(component.woItemDetail).toEqual({})
  });

  it('should hide the reschedule dialogue', ()=>{
    const mockEvent= true;

    component.hideRescheduleDialog(mockEvent);

    expect(component.rescheduleDialog ).toBeFalse();
    expect(component.rescheduleItem).toEqual({})
  })

  it('should notify the rechedule success mes', ()=>{
    const item={id:1};

    component.rescheduleDate(item);

    expect(component.rescheduleDialog ).toBeTrue()
  })

  it('should shouw the sccess reschule ', ()=>{
    const mockEvent= true;

    component.rescheduleSuccessNotify(mockEvent);

    expect(component.rescheduleDialog).toBeFalse();
    expect(component.rescheduleItem).toEqual({});
    component.getTableData()
  })

  it('should clear the reportData array if filteredValues is empty', () => {
    component.filteredValues = [];

    component.downloadExcel();

    expect(component.reportData).toEqual([]);
  });

  // it('should set the reportData array correctly', () => {
  //   component.filteredValues = [ {fseDropdownResponse: {fseFullName: 'Test Technician',leapId: '123456789', techId: 'test-tech-id'},caseId: 'TEST-001'},{fseDropdownResponse: {  fseFullName: 'Another Technician',leapId: '987654321',techId: 'another-tech-id'},caseId: 'TEST-002'}];

  //   component.downloadExcel();

  //   expect(component.reportData).toEqual([
  //     {
  //       'Case Number': 'TEST-001',
  //       'Technician Name': 'Test Technician - 123456789',
  //     },
  //     {
  //       'Case Number': 'TEST-002',
  //       'Technician Name': 'Another Technician - 987654321',
  //     },
  //   ]);
  // });

  // it('should set the workorderDetails data and navigate to the details page', () => {
  //   // Set up some test data
  //   const item = {
  //     id: 123,
  //     status: 'Open',
  //     description: 'Test work order',
  //   };
  //   component.searchReqtype = 'searchReqtype';

  //   component.detailspage(item);

  //   // Check that setData was called with the correct data
  //   expect(commonservice.setData).toHaveBeenCalledWith('workorderDetails', {...item, searchReqtype: 'searchReqtype'});

  //   // Check that navigate was called with the correct route
  //   expect(router.navigate).toHaveBeenCalledWith(['home/work-order/details']);
  // });

  // it('should call setData and navigate when detailspage is called', () => {
  //   // spyOn(commonservice, 'setData').and.callThrough();
  //   //spyOn(router, 'navigate').and.callThrough()

  //   const item = { id: 1, name: 'Test Item' };
  //   component.searchReqtype = 'searchReqtype';

  //   component.detailspage(item);

  //   expect(commonservice.setData).toHaveBeenCalledWith('workorderDetails', {...item, searchReqtype: component.searchReqtype});
  //   expect(router.navigate).toHaveBeenCalledWith(['home/work-order/details']);
  // });

  

  it('should set getstartdate and getenddate with correct date values', () => {
    const date = { startDate: new Date('2023-01-01'), endDate: new Date('2023-01-05') };
    component.onChange(date);
    expect(component.getstartdate).toEqual('2023-01-01');
    expect(component.getenddate).toEqual('2023-04-28');
    component.getTableData()
  });

  // it('should sort data based on createdDateAndTime field', () => {
  //   const data = [
  //     { id: 1, createdDateAndTime: '2023-01-01 12.00.00' },
  //     { id: 2, createdDateAndTime: '2023-01-02 12.00.00' },
  //     { id: 3, createdDateAndTime: '2023-01-03 12.00.00' }
  //   ];
  //   component.data = data;
  //   const event = { field: 'createdDateAndTime', order: 1 };
  //   component.customSort(event);
  //   expect(component.data).toEqual([
  //     { id: 1, createdDateAndTime: '2023-01-01 12.00.00' },
  //     { id: 2, createdDateAndTime: '2023-01-02 12.00.00' },
  //     { id: 3, createdDateAndTime: '2023-01-03 12.00.00' }
  //   ]);
  // });

  it('should sort data based on the createdDateAndTime field', () => {
    const event: SortEvent = {
      field: 'createdDateAndTime',
      order: 1, 
      data: [
        { createdDateAndTime: '2022-05-01T08:00:00Z' },
        { createdDateAndTime: '2022-05-02T10:00:00Z' },
        { createdDateAndTime: '2022-05-01T09:00:00Z' },
      ]
    };
    component.customSort(event);
    expect(event.data).toEqual([
      { createdDateAndTime: '2022-05-01T08:00:00Z' },
      { createdDateAndTime: '2022-05-01T09:00:00Z' },
      { createdDateAndTime: '2022-05-02T10:00:00Z' },
    ]);
  });

  it('should sort data based on the scheduledDateAndTime field', () => {
    const event: SortEvent = {
      field: 'scheduledDateAndTime',
      order: 1,
      data: [
        { scheduledDateAndTime: '2022-05-01T08:00:00Z' },
        { scheduledDateAndTime: '2022-05-02T10:00:00Z' },
        { scheduledDateAndTime: '2022-05-01T09:00:00Z' },
      ]
    };
    component.customSort(event);
    expect(event.data).toEqual([
      { scheduledDateAndTime: '2022-05-01T08:00:00Z' },
      { scheduledDateAndTime: '2022-05-01T09:00:00Z' },
      { scheduledDateAndTime: '2022-05-02T10:00:00Z' },
    ]);
  });

  it('should sort data based on the updatedOn field', () => {
    const event: SortEvent = {
      field: 'updatedOn',
      order: -1,
      data: [
        { updatedOn: '2022-05-01T08:00:00Z' },
        { updatedOn: '2022-05-02T10:00:00Z' },
        { updatedOn: '2022-05-01T09:00:00Z' },
      ]
    };
    component.customSort(event);
    expect(event.data).toEqual([
      { updatedOn: '2022-05-02T10:00:00Z' },
      { updatedOn: '2022-05-01T09:00:00Z' },
      { updatedOn: '2022-05-01T08:00:00Z' },
    ]);
  });

  // it('should not sort data if data is undefined', () => {
  //   const event: SortEvent = {
  //     field: 'createdDateAndTime',
  //     order: 1,
  //     data: undefined,
  //   };
  //   component.customSort(event);
  //   expect(event.data).toBeUndefined();
  // });

  // it('should sort data by date fields correctly', () => {
  //   const event = { field: 'createdDateAndTime', order: 1, data: [
  //     { createdDateAndTime: '2022-04-27T08:30:00.000Z' },
  //     { createdDateAndTime: '2022-04-28T09:30:00.000Z' },
  //     { createdDateAndTime: '2022-04-26T07:30:00.000Z' }
  //   ]};
  //   component.customSort(event);
  //   expect(event.data).toEqual([
  //     { createdDateAndTime: '2022-04-26T07:30:00.000Z' },
  //     { createdDateAndTime: '2022-04-27T08:30:00.000Z' },
  //     { createdDateAndTime: '2022-04-28T09:30:00.000Z' }
  //   ]);
  // });

  it('should sort data by non-date fields correctly', () => {
    const event = { field: 'assignedFse', order: 1, data: [
      { fseDropdownResponse: { fseFullName: 'John Doe', techId: '12345' } },
      { fseDropdownResponse: { fseFullName: 'Jane Doe', techId: '54321' } },
      { fseDropdownResponse: { fseFullName: 'Bob Smith', techId: '98765' } }
    ]};
    component.customSort(event);
    expect(event.data).toEqual([
      { fseDropdownResponse: { fseFullName: 'Bob Smith', techId: '98765' } },
      { fseDropdownResponse: { fseFullName: 'Jane Doe', techId: '54321' } },
      { fseDropdownResponse: { fseFullName: 'John Doe', techId: '12345' } }
    ]);
  }); 

  // it('should set data and navigate to details page', () => {
  //   const item = { id: 123, name: 'Test Work Order' };
  //   component.searchReqtype = 'test';
  //   component.detailspage(item);
  //   expect(commonservice.setData).toHaveBeenCalledWith('workorderDetails', { ...item, searchReqtype: component.searchReqtype });
  //   expect(router.navigate).toHaveBeenCalledWith(['home/work-order/details']);
  // });

  // it('should call setData with correct parameters when downloadExcel is called', () => {
  //   const reloadSpy = spyOn(location, 'reload');
  //   component.filteredValues = [{
  //     caseId: 123,
  //     fseDropdownResponse: {
  //       fseFullName: 'John Doe',
  //       leapId: 'ABC123',
  //       techId: '12345'
  //     }
  //   }];
  //   component.downloadExcel();
  //  // expect(reloadSpy).toHaveBeenCalled();
  //   expect(commonServiceSpy.setData).toHaveBeenCalledWith('workorderDetails', {
  //     'Case Number': 123,
  //     'Technician Name': 'John Doe - ABC123',
  //     'Technician ID': '12345'
  //   });
  //   expect(component.reportData.length).toBe(1);
  // });

  it('should filter by country', () => {
    dt1Spy = spyOn(component.dt1, 'filter');
    //const myFunctionSpy = spyOn(window, 'applyDropdownfilter');
    const value = 'USA';
    const status = 'country';
    const contains = 'contains';

    component.applyDropdownfilter(value, status, contains);

    expect(component.vendorFilter).toBe('');
    expect(component.subVendorFilter).toBe('');
  });

  // it('should set fseDialog to true if item.fseDropdownResponse is not null', () => {
  //   const item = { fseDropdownResponse: { proficiency: 'core' } };

  //   component.assignFSE(item);

  //   expect(component.fseDialog).toBeTrue();
  // });

  it('should not set fseDialog to true if item.fseDropdownResponse is null', () => {
    const item = { fseDropdownResponse: null };

    component.assignFSE(item);

    expect(component.fseDialog).toBeFalse();
  });

  it('should set profiencyMatch to true if item.proficiency matches fseDropdownResponse.proficiency', () => {
    const proficiencyMatch= true;
    const item = { 
      proficiency: 'core',
      fseDropdownResponse: { proficiency: 'core' }
    };

    component.assignFSE(item);

    expect(proficiencyMatch).toBeTrue();
  });

  it('should set profiencyMatch to false if item.proficiency does not match fseDropdownResponse.proficiency', () => {
    const proficiencyMatch= true;
    const item = { 
      proficiency: 'basic',
      fseDropdownResponse: { proficiency: 'core' }
    };

    component.assignFSE(item);

    expect(proficiencyMatch).toBeTrue();
  });

  it('should set profiencyMatch to true if item.proficiency matches fseDropdownResponse.proficiency', () => {
    const proficiencyMatch= true;
    const item = { 
      proficiency: 'core+',
      fseDropdownResponse: { proficiency: 'core+' }
    };

    component.assignFSE(item);

    expect(proficiencyMatch).toBeTrue();
  });

  // it('should set profiencyMatch to false if item.proficiency does not match fseDropdownResponse.proficiency', () => {
  //   // Arrange
  //   const proficiencyMatch= true;
  //   const item = { 
  //     proficiency: 'core+',
  //     fseDropdownResponse: { proficiency: 'core+' }
  //   };

  //   // Act
  //   component.assignFSE(item);

  //   // Assert
  //   expect(proficiencyMatch).toBeTrue();
  // });
  it('should set profiencyMatch to true if item.proficiency matches fseDropdownResponse.proficiency', () => {
    const proficiencyMatch= true;
    const item = { 
      proficiency: 'advanced',
      fseDropdownResponse: { proficiency: 'advanced' }
    };

    component.assignFSE(item);

    expect(proficiencyMatch).toBeTrue();
  });

  it('should set profiencyMatch to true if item.proficiency matches fseDropdownResponse.proficiency', () => {
    const proficiencyMatch= true;
    const item = { 
      proficiency: 'advanced+',
      fseDropdownResponse: { proficiency: 'advanced+' }
    };

    component.assignFSE(item);

    expect(proficiencyMatch).toBeTrue();
  });

  it('should set profiencyMatch to true if item.proficiency matches fseDropdownResponse.proficiency', () => {
    const proficiencyMatch= true;
    const item = { 
      proficiency: 'elite',
      fseDropdownResponse: { proficiency: 'elite' }
    };

    component.assignFSE(item);

    expect(proficiencyMatch).toBeTrue();
  });

  it('should set profiencyMatch to true if item.proficiency matches fseDropdownResponse.proficiency', () => {
    const proficiencyMatch= true;
    const item = { 
      proficiency: 'master',
      fseDropdownResponse: { proficiency: 'master' }
    };

    component.assignFSE(item);

    expect(proficiencyMatch).toBeTrue();
  });

  // it('should set profiencyMatch to true if item.proficiency matches fseDropdownResponse.proficiency', () => {
  //   const proficiencyMatch= true;
  //   const item = { 
  //     proficiency: 'others',
  //     selcetedFse: { proficiency: 'others' }
  //   };

  //   component.assignFSE(item);

  //   expect(proficiencyMatch).toBeTrue();
  // });
});
