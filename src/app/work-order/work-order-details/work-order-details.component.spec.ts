import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TableModule } from 'primeng/table';
import { CommonService } from 'src/app/core/common.service';
import { WorkOrderService } from '../service/work-order.service';
import { TimelineModule } from 'primeng/timeline';
import { MatExpansionModule } from '@angular/material/expansion';
import { WorkOrderDetailsComponent } from './work-order-details.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { of } from 'rxjs/internal/observable/of';

describe('WorkOrderDetailsComponent', () => {
  let component: WorkOrderDetailsComponent;
  let fixture: ComponentFixture<WorkOrderDetailsComponent>;
  let router: Router;
  let commonservice: CommonService;
  let WorkorderService: WorkOrderService

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule ,HttpClientTestingModule, ReactiveFormsModule,TableModule,TimelineModule,MatExpansionModule,BrowserAnimationsModule],
      declarations: [ WorkOrderDetailsComponent ],
      providers:[WorkOrderService,CommonService,Router]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkOrderDetailsComponent);
    WorkorderService = jasmine.createSpyObj('WorkOrderService', ['getWorkOrderHistory', 'getFseJobDetails']);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    commonservice= TestBed.inject(CommonService)
    WorkorderService= TestBed.inject(WorkOrderService)
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // it('should display the SO number', () => {
  //   component.order = { soNumber: '12345' };
  //   expect(component.order.soNumber).toBe('12345');
  // });

  it('should hide dialogue when data is true', ()=>{
    component.woDialog= true;
    component.woItem= {id:1}

    component.hideDialog(true);
    expect(component.woDialog).toBeFalse();
    expect(component.woItem).toEqual({})
  });

  it('should get the view details', ()=>{
    component.woItem= {id:1};
    component.woDialog= false;

    component.viewDetails({id:1});
    expect(component.woItem).toEqual({id:1});
    expect(component.woDialog).toBeTrue()
  })

  it('should navigate to Rejected route', () => {
    spyOn(router, 'navigate');
    component.back('Rejected');
    expect(router.navigate).toHaveBeenCalledWith(['home/work-order/rejected']);
  });

  it('should call commonService setData method with empty object', () => {
    spyOn(commonservice, 'setData');
    component.back('');
    expect(commonservice.setData).toHaveBeenCalledWith('workorderDetails', {});
  });

  it('should navigate to Assigned route', () => {
    spyOn(router, 'navigate');
    component.back('Assigned');
    expect(router.navigate).toHaveBeenCalledWith(['home/work-order/assigned']);
  });

  it('should return history.reason if history.reason is not OTHERS', () => {
    const history = { reason: 'medical' };
    const result = component.showReason(history);
    expect(result).toEqual('medical');
  });

  // it('should return history.reasonOthers if history.reason is OTHERS', () => {
  //   const history = { reason: 'others', reasonOthers: 'family emergency' };
  //   const result = component.showReason(history);
  //   expect(result).toEqual('family emergency');
  // });

  // it('should return an empty string if history.reason is undefined', () => {
  //   const history = {};
  //   const result = component.showReason(history);
  //   expect(result).toEqual('');
  // });

  // it('should return an empty string if history.reason is not a string', () => {
  //   const history = { reason: 123 };
  //   const result = component.showReason(history);
  //   expect(result).toEqual('');
  // });

  // it('should return history.reason trimmed and in uppercase if history.reason is not OTHERS', () => {
  //   const history = { reason: '   mEdIcAL   ' };
  //   const result = component.showReason(history);
  //   expect(result).toEqual('MEDICAL');
  // });

  // it('should return history.reasonOthers trimmed and in uppercase if history.reason is OTHERS', () => {
  //   const history = { reason: 'oThErS', reasonOthers: 'family emergency' };
  //   const result = component. showReason(history);
  //   expect(result).toEqual('FAMILY EMERGENCY');
  // });

  it('should update customerInfo values with corresponding values from fseJobDetails if available', () => {
    component.customerInfo = [
      { id: 'firstName', label: 'First Name', value: 'John' },
      { id: 'lastName', label: 'Last Name', value: 'Doe' }
    ];
    component.fseJobDetails = { firstName: 'Jane', lastName: 'Smith' };
    component.setFseDetails();
    expect(component.customerInfo).toEqual([
      { id: 'firstName', label: 'First Name', value: 'Jane' },
      { id: 'lastName', label: 'Last Name', value: 'Smith' }
    ]);
  });

  it('should set customerInfo values to "NA" if corresponding values are not available in fseJobDetails', () => {
    component.customerInfo = [
      { id: 'email', label: 'Email', value: 'john.doe@example.com' },
      { id: 'phone', label: 'Phone', value: '555-1234' }
    ];
    component.fseJobDetails = { email: 'jane.smith@example.com' };
    component.setFseDetails();
    expect(component.customerInfo).toEqual([
      { id: 'email', label: 'Email', value: 'jane.smith@example.com' },
      { id: 'phone', label: 'Phone', value: 'NA' }
    ]);
  });

  it('should get dialogue date', ()=>{
    // const value: {id:1}
    const value= 1
    component.getDialogData(value);
    expect(component.isLoading).toBeTrue()
  })

  // it('should call forkJoin with correct arguments', () => {
  //   const getWorkOrderHistorySpy = spyOn(WorkorderService, 'getWorkOrderHistory').and.returnValue(of([{ output: [] }]));
  //   const getFseJobDetailsSpy = spyOn(WorkorderService, 'getFseJobDetails').and.returnValue(of([{ output: {  } }]));
  //   const historyDataSet = { fseId: 'NA', searchRequestType: undefined, soId: 'NA', soNumber: 'NA', userName: null, timeZone: null  };
  //   const fseDataSet = { fseId: 'NA', soNumber: 'NA', searchRequestType: undefined, soId: 'NA', userName: null, timeZone: null };
  //   const value= {}
  //   component.getDialogData(value  );
  //   expect(getWorkOrderHistorySpy).toHaveBeenCalledWith(historyDataSet);
  //   expect(getFseJobDetailsSpy).toHaveBeenCalledWith(fseDataSet);
  // });
});
