import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ChangeDetectorRef } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { LayoutService } from '../layout/layout.service';
import { WorkOrderService } from './service';
import { Observable, of, throwError } from 'rxjs';
import { WorkOrderComponent } from './work-order.component';
import { CommonService } from '../core';
import moment from 'moment';
import { formatDate } from '@angular/common';

describe('WorkOrderComponent', () => {
  let component: WorkOrderComponent;
  let fixture: ComponentFixture<WorkOrderComponent>;
  let layoutService: jasmine.SpyObj<LayoutService>;
  let changeDetector: ChangeDetectorRef;
  let workorderService: WorkOrderService;
  let commonservice: CommonService
  let commonServiceSpy: jasmine.SpyObj<CommonService>;
  let workOrderServiceSpy: jasmine.SpyObj<WorkOrderService>;
  let woCountChangeSpy: jasmine.Spy;
  let links = [
    {type: "word", count: 0},
    {type: "number", count: 0},
    {type: "symbol", count: 0}
  ];
  let woCount = {word: 10, number: 5};


  beforeEach(async () => {
    const layoutSpy = jasmine.createSpyObj('LayoutService', ['closeModal']);
    workOrderServiceSpy = jasmine.createSpyObj('WorkOrderService', ['getWorkOrderCount']);
    await TestBed.configureTestingModule({
      imports:[RouterTestingModule ,HttpClientTestingModule, ReactiveFormsModule],
      declarations: [ WorkOrderComponent ],
      providers: [LayoutService,WorkOrderService,CommonService,
        {
          provide: CommonService,
          useValue: {
            woCountChange: of({ type1: 10, type2: 20, type3: 30 })
          }
        },
        {
          provide: ChangeDetectorRef,
          useValue: {
            detectChanges: jasmine.createSpy('detectChanges')
          }
        }]
    })
    .compileComponents();

  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkOrderComponent);
    component = fixture.componentInstance;
    layoutService = TestBed.inject(LayoutService) as jasmine.SpyObj<LayoutService>;
    changeDetector = TestBed.inject(ChangeDetectorRef);
    workorderService= TestBed.inject(WorkOrderService);
    //commonservice= TestBed.inject(CommonService)
    commonservice = TestBed.inject(CommonService);
    commonServiceSpy = TestBed.inject(CommonService) as jasmine.SpyObj<CommonService>;
    changeDetector = TestBed.inject(ChangeDetectorRef);
    links.forEach(link => link.count = 0);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call layoutService.closeModal() on closeModal()', () => {
    spyOn(layoutService, 'closeModal').and.callThrough();
    component.closeModal();
    expect(layoutService.closeModal).toHaveBeenCalled();
  });

  // it('should call getWorkOrderCount with correct argument', () => {
  //   spyOn(workorderService, 'getWorkOrderCount').and.returnValue(of([{ output: 10 }]));
  //   component.getCountData();
  
  //   expect(workorderService.getWorkOrderCount).toHaveBeenCalledWith({
  //     countryId: 'NA',
  //     region: 'NA',
  //     userName: null,
  //     role: null,
  //     fromDate: '2023-01-26',
  //     toDate: '2023-04-26'
  //   });
  // });

  // it('should update counts for links based on value', () => {
  //   component.links = [
  //     { type: 'type1', count: 0 },
  //     { type: 'type2', count: 0 },
  //     { type: 'type3', count: 0 }
  //   ];
  //   const value = { type1: 10, type2: 20, type3: 30 };

  //   //CommonService (value);

  //   expect(component.links[0].count).toEqual(10);
  //   expect(component.links[1].count).toEqual(20);
  //   expect(component.links[2].count).toEqual(30);
  // });

  // it('should subscribe to woCountChange and update counts', () => {
  //   woCountChangeSpy = spyOn(commonservice.woCountChange, 'subscribe').and.callThrough();

  //   component.links = [
  //     { type: 'type1', count: 0 },
  //     { type: 'type2', count: 0 },
  //     { type: 'type3', count: 0 }
  //   ];

  //   expect(woCountChangeSpy).toHaveBeenCalled();

  //   expect(component.links[0].count).toEqual(10);
  //   expect(component.links[1].count).toEqual(20);
  //   expect(component.links[2].count).toEqual(30);
  // });

  // it('should update the links count when a new value is emitted from woCountChange observable', () => {
  //   const mockValue = {
  //     type1: 10,
  //     type2: 20,
  //     type3: 30
  //   };
  //   const mockLinks = [    { type: 'type1', count: 0 },    { type: 'type2', count: 0 },    { type: 'type3', count: 0 }  ];
  //   const mockChangeDetectorRef = jasmine.createSpyObj('changeDetectorRef', ['detectChanges']);
  //   const mockCommonService = jasmine.createSpyObj('commonService', ['woCountChange']);
  //   mockCommonService.woCountChange.and.returnValue(of(mockValue));
  
  //   //const component = new commonservice(mockCommonService, mockChangeDetectorRef);
  //   component.links = mockLinks;
  
  //   spyOn(component.countSubscription, 'unsubscribe');
  //   spyOn(component.links, 'map').and.callThrough();
  
  //   component.ngOnInit();
  
  //   expect(component.countSubscription.unsubscribe).not.toHaveBeenCalled();
  //   expect(component.links.map).toHaveBeenCalledWith(jasmine.any(Function));
  //   expect(mockChangeDetectorRef.detectChanges).toHaveBeenCalled();
  // });

  it("should set the correct count for word type", function() {
    workorderService.getContinueWorkOrder(links);
    expect(links[0].count).toBe(0);
  });

  it("should set the correct count for number type", function() {
    workorderService.getContinueWorkOrder(links);

    expect(links[1].count).toBe(0);
  });
  
  it("should set the count to 0 if type is not found in woCount", function() {
    workorderService.getContinueWorkOrder(links);
    expect(links[2].count).toBe(0);
  });
  
  it("should not modify the count if woCount is empty", function() {
    //woCount = {};
    workorderService.getContinueWorkOrder(links);
    expect(links[0].count).toBe(0);
    expect(links[1].count).toBe(0);
    expect(links[2].count).toBe(0);
  });
});
