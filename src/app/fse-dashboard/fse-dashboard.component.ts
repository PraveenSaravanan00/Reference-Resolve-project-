import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { WorkOrderService } from 'src/app/work-order/service';
import * as moment from 'moment';
import { Common } from 'src/app/core/constants/messages';
import { formatDate } from '@angular/common';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
@Component({
  selector: 'app-fse-dashboard',
  templateUrl: './fse-dashboard.component.html',
  styleUrls: ['./fse-dashboard.component.scss']
})
export class FseDashboardComponent {
  selectedLang = localStorage.getItem('selectedLanguage') || 'en';
  public filterForm!: UntypedFormGroup;
  userName: string | null = sessionStorage.getItem('userName');
  role: string | null = sessionStorage.getItem('role') ?? 'NA';
  country: string | null = sessionStorage.getItem('country') ?? 'NA';
  region: string | null = sessionStorage.getItem('region') ?? 'NA';
  commonMessages: any = Common;
  calenderDate!: any;

  slaDateRange: any = {
    'Today': [moment(), moment()],
    'Tomorrow': [moment().add(1, 'days'), moment().add(1, 'days')],
    'Next 7 Days': [moment(), moment().add(6, 'days')],
    'Last 30 Days': [moment().subtract(29, 'days'), moment()],
  }

  today: any = new Date();

  getSLAMaxDate(): any {
    return formatDate(<any>moment().add(1, 'months'), 'yyyy-MM-dd', 'en');
  }

  getSLAMinDate(): any {
    return formatDate(<any>moment().subtract(1, 'months'), 'yyyy-MM-dd', 'en');
  }

  getdate: any = '';
  getstartdate: any = moment().subtract(2, 'months').format('YYYY-MM-DD');
  getenddate: any = moment().add(1, 'months').format('YYYY-MM-DD');
  sla_startDate: any
  sla_endDate: any
  getdefaultDate = '';
  subVendorFilter: any[] = [];
  subVendorIdList: any[] = [];
  woCountData: any = {};
  isLoading = false;
  filterFSE: any = [];
  date = moment();
  fseList: any = {};
  assignedToList: any[] = [];
  closedWorkOrderOptions: any;
  totalWorkOrder = 0;
  totalAssignedCount: any;
  totalnewOrdersCount: any;
  totalClosedCount: any;
  assignedWOChart: any;
  closeResult = '';
  openWoSeries: any[] = [{
      chartId: 'open-wo-chart-1',
      title: '',
      keyX: 'Vendor',
      keyY: 'Open WO Count',
      data: [    
      ]
    }];
  closedWoSeries: any[] = [ {
      chartId: 'open-wo-chart-3',
      title: '',
      keyX: 'Vendor',
      keyY: 'Closed WO Count',
      data: [    
      ]
    }];
  assignedWoSeries: any[] = [ {
      chartId: 'open-wo-chart-2',
      title: '',
      keyX: 'Technician',
      keyY: 'Assigned WO Count',
      data: [    
      ]
    }];
  isVendorFilter = false;
  isAssignedFilter = false;
  chartList: any[] = ['openWO', 'assignedWO', 'closedWo']
  caseCount: any = { "Assigned": 0, "Started Trip": 0, "New Order": 0, "Awaiting Approval": 0, "Active": 0, "Closed": 0, "Checked In": 0, "Rescheduled_New": 0, "Rescheduled_Assigned": 0 , "Accepted": 0 };
  dashboardWorkOrderFilter: any = {}; 

  constructor( private modalService: NgbModal, private formBuilder: UntypedFormBuilder, private translateService: TranslateService, private workOrderService: WorkOrderService) {
  }

  ngOnInit() {
    this.filterForm = this.formBuilder.group({
      calendar: '',
      vendor: [],
      assignedTo: []
    });
    this.getFseList();
    this.getFilterData();
  }

  getTranslation(key: string) {
    return this.translateService.instant(key);
  }

  ngDoCheck(): void {
    this.getLanguage();
  }

  getLanguage() {
    let language = localStorage.getItem('selectedLanguage') || 'en';
    if (this.selectedLang !== language) {
      this.getWoCountData();
      this.selectedLang = language;
    }
    this.translateService.use(language);
  }
  
  getWoCountData() {
    this.modalService.dismissAll();
    this.isLoading = true;
    this.saveFilter();
    let reqData = {
      "fromDate": this.getdate?.startDate ? null : this.getstartdate,
      "toDate": this.getdate?.endDate ? null : this.getenddate,
      "role": this.role,
      "userName": this.userName,
      "vendorId": (this.subVendorFilter && this.subVendorFilter.length) ? this.subVendorFilter : [],
      "slaFromDate":this.getdate?.startDate ? formatDate(this.getdate?.startDate, 'yyyy-MM-dd', 'en') :null,
      "slaToDate":this.getdate?.endDate ? formatDate(this.getdate?.endDate, 'yyyy-MM-dd', 'en') : null
    }
    const subscription = this.workOrderService.getWoCount(reqData).subscribe(
      (res: any) => {
        this.isVendorFilter = false;
        this.isAssignedFilter = false
        if (res && res.output) {
          this.woCountData = res.output;
          this.createChartData();
        }
        this.isLoading = false;
        if(this.subVendorFilter && this.subVendorFilter.length) {
          this.isVendorFilter = true;
        }
        if(this.filterFSE && this.filterFSE.length) {
          this.isAssignedFilter = true
        }
      },
      (error) => {
        this.isLoading = false;
      }
    );
  }

  async getFilterData() {
    this.workOrderService.getWorkOrderFilter({ filterType: 'NA', role: this.role, userName: this.userName, region: this.region }).subscribe((res: any) => {
      this.subVendorIdList = res && res['output'] && res['output']['subVendorIdList'] ? res['output']['subVendorIdList'] : [];
    })
  }

  getFseList() {
    this.isLoading = true;
    if (this.workOrderService.fseList) {
      this.fseList = this.workOrderService.fseList;
      this.getAssignedToList();
      this.getWoCountData();
    } else {
      this.fseList = {};
      const dataSet = {
        countryId: this.country,
        region: this.region,
        role: this.role,
        userName: this.userName,
        serviceProviderId: 'NA'
      };
      const subscription = this.workOrderService.getWorkOrderFSE(dataSet).subscribe((res: any) => {
        this.fseList = res && res['output'] ? res['output'] : {};
        this.workOrderService.fseList = res && res['output'] ? res['output'] : null;
        this.getAssignedToList();
        this.getWoCountData();
      }, error => {
        this.isLoading = false;
      })
    }
  }

  getAssignedToList() {
    this.assignedToList = [];
    if (this.fseList) {
      let keys = Object.keys(this.fseList);
      if (this.subVendorFilter.length) {
        keys = this.subVendorFilter;
      }
      for (let key of keys) {
        for (let item of this.fseList[key]) {
          let data: any = {}
          data.fseUserName = item.engineerUserName;
          data.proficiency = item.engineerProficiency;
          data.fseFullName = item.engineerFullName;
          data.techId = item.engineerTechId;
          data.leapId = item.leapId;
          this.assignedToList.push(data);
        }
      }
    }
    this.assignedToList.sort((a, b) => a.fseFullName.localeCompare(b.fseFullName));
  }

  createChartData() {
    this.caseCount = { "Assigned": 0, "Started Trip": 0, "New Order": 0, "Awaiting Approval": 0, "Active": 0, "Closed": 0, "Checked In": 0, "Rescheduled_Assigned": 0,"Rescheduled_New": 0, "Accepted": 0 };
    let subvendorCounts = this.woCountData?.subvendorCounts || []
    this.openWoSeries = [{
      chartId: 'open-wo-chart-1',
      title: '',
      keyX: 'Vendor',
      keyY: 'Open WO Count',
      data: [    
      ]
    }];
    this.closedWoSeries = [ {
      chartId: 'open-wo-chart-3',
      title: '',
      keyX: 'Vendor',
      keyY: 'Closed WO Count',
      data: [    
      ]
    }];
    this.assignedWoSeries =[ {
      chartId: 'open-wo-chart-2',
      title: '',
      keyX: 'Technician',
      keyY: 'Assigned WO Count',
      data: [    
      ]
    }];
    for (let subVendor of subvendorCounts) {
     if(subVendor.totalnewOrdersCount || subVendor.totalAssignedCount) {
        this.openWoSeries[0].data.push({ valueX: this.subVendorIdList.filter(e=>e.subVendorId === subVendor.subVendorId).map(e=>e.vendorName), valueY: subVendor.totalnewOrdersCount + subVendor.totalAssignedCount});
      }
      if(subVendor.totalClosedCount) {
        this.closedWoSeries[0].data.push({ valueX:  this.subVendorIdList.filter(e=>e.subVendorId === subVendor.subVendorId).map(e=>e.vendorName),  valueY: subVendor.totalClosedCount});
      }
      this.caseCount['New Order'] = subVendor.totalnewOrdersCount ? this.caseCount['New Order'] + subVendor.totalnewOrdersCount : this.caseCount['New Order'];
      this.caseCount['Active'] = (subVendor.totalnewOrdersCount || subVendor?.totalAssignedCount) ? this.caseCount['Active'] + (subVendor.totalnewOrdersCount + subVendor?.totalAssignedCount) : this.caseCount['Active'];
      this.caseCount['Rescheduled_New'] = subVendor.totalnewOrdersRescheduledCount ? this.caseCount['Rescheduled_New'] + subVendor.totalnewOrdersRescheduledCount : this.caseCount['Rescheduled_New'];
      this.caseCount['Closed'] = subVendor.totalClosedCount ? this.caseCount['Closed'] + subVendor.totalClosedCount : this.caseCount['Closed'];
      let fseCounts = subVendor?.fseCounts || []
      for (let fseCount of fseCounts) {
        if (fseCount?.assignedCount) {
          if (this.filterFSE && this.filterFSE.length) {
              if(this.filterFSE.includes(fseCount.fseTechId)) {
                this.assignedWoSeries[0].data.push({ valueX: this.getFSEName(fseCount.fseTechId), valueY: fseCount.assignedCount})
              }
          } else {
            this.assignedWoSeries[0].data.push({ valueX: this.getFSEName(fseCount.fseTechId), valueY: fseCount.assignedCount})
          }
          this.caseCount['Assigned'] = fseCount?.assignedCount ? this.caseCount['Assigned'] + fseCount?.assignedCount : this.caseCount['Assigned'];
          this.caseCount['Started Trip'] = fseCount?.statusAndCounts?.['Started Trip'] ? this.caseCount['Started Trip'] + fseCount?.statusAndCounts?.['Started Trip'] : this.caseCount['Started Trip'];
          this.caseCount['Checked In'] = fseCount?.statusAndCounts?.['Checked In'] ? this.caseCount['Checked In'] + fseCount?.statusAndCounts?.['Checked In'] : this.caseCount['Checked In'];
          this.caseCount['Rescheduled_Assigned'] = fseCount?.statusAndCounts?.['Rescheduled_Assigned'] ? this.caseCount['Rescheduled_Assigned'] + fseCount?.statusAndCounts?.['Rescheduled_Assigned'] : this.caseCount['Rescheduled_Assigned'];
          this.caseCount['Accepted'] = fseCount?.statusAndCounts?.['Accepted'] ? this.caseCount['Accepted'] + fseCount?.statusAndCounts?.['Accepted'] : this.caseCount['Accepted'];
          
          if(!this.filterFSE || !this.filterFSE.length || this.filterFSE.includes(fseCount.fseTechId)) {
         
          }
        }
      }
    }
    if(!this.assignedWoSeries[0].data.length) {
      this.assignedWoSeries = [ {
      chartId: 'open-wo-chart-2',
      title: '',
      keyX: 'Technician',
      keyY: 'Assigned WO Count',
      data: [    
      ]
    }];
    }
    this.totalAssignedCount = this.woCountData?.totalAssignedCount;
  }

  getFSEName(techId: string) {
    let fse: any = this.assignedToList.filter(data => ((data.leapId && data.leapId === techId) || data.techId === techId));
    if (fse && fse.length) {
      return `${fse[0].fseFullName}-${fse[0].leapId ? fse[0].leapId : fse[0].techId}`
    }
    return techId
  }

  drop(event: CdkDragDrop<string[]>) {
    moveItemInArray(this.chartList, event.previousIndex, event.currentIndex);
  }

  showModalDialog(content: any) {
    let workOrderFilter: any = this.dashboardWorkOrderFilter;
    if (workOrderFilter) {
      this.getdate =  workOrderFilter?.getdate ? workOrderFilter?.getdate : '';
      this.subVendorFilter = workOrderFilter?.subVendorFilter ? workOrderFilter?.subVendorFilter :[];
      this.filterFSE = workOrderFilter?.filterFSE ?  workOrderFilter?.filterFSE : [];
    }
    this.modalService.open(content, {
      ariaLabelledBy: 'modal-basic-title',
      windowClass: 'modalPopUpRight',
      size: 'lg',
      scrollable: true
    }).result.then((result) => {
      this.closeResult = `${this.translateService.instant('Closed with')}: ${result}`;
    }, (reason) => {
      this.closeResult = `${this.translateService.instant('Dismissed')} ${this.getDismissReason(reason)}`;
    });
  }

  getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return this.translateService.instant('by pressing ESC');
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return this.translateService.instant('by clicking on a backdrop');
    } else {
      return `with: ${reason}`;
    }
  }

  clear(value:boolean) {
    this.filterForm.reset({
      calendar:"",
      vendor: "",
      assignedTo: ""
    });
    this.getdate = null;
    this.subVendorFilter =[];
    this.filterFSE = [];
    if(value){
      this.dashboardWorkOrderFilter = {};
      this.getWoCountData();
    }
  }

  isFilterApplied() {
    let filter = this.dashboardWorkOrderFilter;
    return !!(filter?.getdate || (filter?.subVendorFilter?.length) || (filter?.filterFSE?.length));
  }

  saveFilter() {
    let previousFilter: any = this.dashboardWorkOrderFilter || {};
    this.dashboardWorkOrderFilter = {
      getdate: this.getdate || previousFilter?.getdate || '',
      subVendorFilter: this.subVendorFilter || previousFilter?.subVendorFilter || [],
      filterFSE: this.filterFSE || previousFilter?.filterFSE || []
    };
    let filter = {
      calenderDate: this.calenderDate ? this.calenderDate : '',
      filterFSE: this.filterFSE.length ? this.filterFSE : [],
      subVendorFilter: this.subVendorFilter.length ? this.subVendorFilter : [],
      slaCalenderDate: this.getdate ? this.getdate : '',
    }
    sessionStorage.setItem('work-order-filter', JSON.stringify(filter));
  }
}