import { Component, OnInit, ViewChild, ChangeDetectorRef, ViewChildren, QueryList, OnDestroy } from '@angular/core';
import { formatDate } from '@angular/common';
import { Router } from '@angular/router';
import { Table } from 'primeng/table';
import * as moment from 'moment';
import { WorkOrderService } from '../service/work-order.service';
import { FseDialogComponent } from '../fse-dialog/fse-dialog.component';
import { CommonService } from 'src/app/core';
import { Common, WorkOrder } from 'src/app/core/constants/messages';
import { cloneDeep } from 'lodash-es';
import { SortEvent } from 'primeng/api';
import { NgbTooltip } from '@ng-bootstrap/ng-bootstrap';
import { statusCode } from 'src/app/core/constants/constants';
import { WORK_ORDER_TABLE } from '../work-order.column';
import { Subscription } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-rejected-order',
  templateUrl: './rejected-order.component.html',
  styleUrls: ['./rejected-order.component.scss']
})
export class RejectedOrderComponent implements OnInit, OnDestroy {
  protected subscriptions: Subscription[] = [];
  userName: string | null = sessionStorage.getItem('userName');
  role: string | null = sessionStorage.getItem('role') ?? 'NA';
  country: string | null = sessionStorage.getItem('country') ?? 'NA';
  region: string | null = sessionStorage.getItem('region') ?? 'NA';
  
  statusCode: any = statusCode;
  commonMessages: any = Common;
  woTable: any = WORK_ORDER_TABLE;
  columns: any = JSON.parse(JSON.stringify(this.woTable.COLUMNS));
  workOrderMessages: any = WorkOrder;
  combinedFilter: string = '';
  getstartdate: any = moment().subtract(2, 'months').format('YYYY-MM-DD');
  getenddate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  calenderDate!: any;
  getdefaultDate = (formatDate(this.getstartdate, 'yyyy/MM/dd', 'en') + '-' + formatDate(this.getenddate, 'yyyy/MM/dd', 'en'));
  ranges: any = {
    'Today': [moment(), moment()],
    'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
    'Last 7 Days': [moment().subtract(6, 'days'), moment()],
    'Last 30 Days': [moment().subtract(29, 'days'), moment()],
    'This Month': [moment().startOf('month'), moment().endOf('month')],
    'Last Month': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')]
  }
  today: any = new Date();
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }

  getMinDate(): any {
    return formatDate(<any>moment().subtract(2, 'months'), 'yyyy-MM-dd', 'en');
  }

  sdmColumns = this.woTable.SDM_COLUMNS;
  defauleCols: any[] = this.woTable.DEFAULT_COLS;
  cols: any[] = [];
  isLoadingPopup: boolean = false;
  isLoading: boolean = false;
  filterFSE: any = '';
  fseList!: any;
  tabledata = [];
  filteredValues: any[] = [];
  reportData: any[] = [];
  originalTableData = [];
  priorityFilter: string = '';
  priorityList: any[] = [];
  countryFilter: string = '';
  countryList: any[] = [];
  subVendorFilter: string = '';
  subVendorIdList: any[] = [];
  vendorFilter: string = '';
  vendorList: any[] = [];
  searchReqtype: string = 'Rejected';
  fseDialog!: boolean;
  rescheduleDialog!: boolean;
  woItemDetail: any = {};
  rescheduleItem: any = {};
  reasonList: any[] = [];
  first = 0
  pageNo = 0;
  sortBy = 'createdDateAndTime';
  sortOrder = -1;
  totalRecords = 0;
  pageSize = 20;
  @ViewChild('dt1') dt1!: Table;
  @ViewChild(FseDialogComponent) FseDialogComponent!: FseDialogComponent;
  @ViewChildren(NgbTooltip) partTooltips!: QueryList<any>;
  tooltipRefs: { [key: string]: NgbTooltip } = {};
  partData: any;
  editColumns = false;
  columnList: string[] = []
  constructor(private router: Router, private workOrderService: WorkOrderService, private commonService: CommonService, private changeDetector: ChangeDetectorRef, private translateService: TranslateService) { }

  ngOnInit(): void {
    let columns: any = sessionStorage.getItem('wo-saved-columns');
    if(columns) {
      this.cols = JSON.parse(columns);
    } else {
      if(this.role === 'SDM') {
        this.cols = [...this.sdmColumns];
      } else {
        this.cols = [...this.defauleCols];
      }
    }
    let data: any = sessionStorage.getItem('appliedFilter');
    if(data) {
      let filter = JSON.parse(data);
      this.calenderDate = filter.calenderDate;
      this.combinedFilter = filter.combinedFilter;
      this.priorityFilter = filter.priorityFilter;
      this.countryFilter =  filter.countryFilter;
      this.vendorFilter = filter.vendorFilter;
      this.subVendorFilter = filter.subVendorFilter;
      this.filterFSE = filter.filterFSE
      this.pageNo = filter.pageNo;
      this.pageSize = filter.pageSize;
      this.first = this.pageNo * this.pageSize;
    }
    let workorderDetails = this.commonService.getData('workorderDetails');
    if (workorderDetails?.searchReqtype === this.searchReqtype && workorderDetails?.filterDates) {
      this.getstartdate = formatDate(workorderDetails.filterDates.startDate, 'yyyy-MM-dd', 'en');
      this.getenddate = formatDate(workorderDetails.filterDates.endDate, 'yyyy-MM-dd', 'en');
      this.getdefaultDate = (formatDate(this.getstartdate, 'yyyy/MM/dd', 'en') + '-' + formatDate(this.getenddate, 'yyyy/MM/dd', 'en'));
    } else {
      this.commonService.setData('workorderDetails', {});
    }
    this.getFseList();
    this.getReasonList();
    this.getFilterData();
  }

  ngDoCheck(): void {
    this.getLanguage();
  }

  getLanguage() {
   let language = localStorage.getItem('selectedLanguage') || 'en';
   this.translateService.use(language);
  }

  getTranslation(key: string) {
    return this.translateService.instant(key);
  }

  getFseList() {
    this.fseList = [];
    const dataSet = {
      countryId: this.country,
      region: this.region,
      role: this.role,
      userName: this.userName,
      serviceProviderId: 'NA'
    };
    const subscription = this.workOrderService.getWorkOrderFSE(dataSet).subscribe((res: any) => {
      this.fseList = res && res['output'] ? [...this.fseList, ...res['output']] : [];
    })
    this.subscriptions.push(subscription);
  }

  /**Get the work order filter data **/
  getFilterData() {
    const subscription = this.workOrderService.getWorkOrderFilter({ filterType: 'NA', role: this.role, userName: this.userName, region: this.region }).subscribe((res: any) => {
      this.priorityList = res && res['output'] && res['output']['priorityList'] ? res['output']['priorityList'] : [];
      this.countryList = res && res['output'] && res['output']['countryList'] ? res['output']['countryList'] : [];
      this.vendorList = res && res['output'] && res['output']['vendorList'] ? res['output']['vendorList'] : [];
      this.subVendorIdList = res && res['output'] && res['output']['subVendorIdList'] ? res['output']['subVendorIdList'] : [];
      this.changeDetector.detectChanges();
    })
    this.subscriptions.push(subscription);
  }

  getTableData(exportFlag?: boolean) {
    this.isLoading = true;
    const dataSet: any = {
      searchReqtype: this.searchReqtype,
      fromDate: this.getstartdate,
      toDate: this.getenddate,
      role: this.role,
      userName: this.userName,
      timeZone: sessionStorage.getItem('timezone'),
      region: this.region,
      pageNumber: this.pageNo,
      pageSize: this.pageSize,
      priority: this.priorityFilter,
      country: this.countryFilter,
      vendorId: this.subVendorFilter,
      assignTo: this.filterFSE,
      commonSearch: this.combinedFilter,
      exportFlag : exportFlag ? exportFlag : false
    };
    if(this.role === 'SDM') {
      dataSet.vendorName = this.vendorFilter;
    }
    const subscription = this.workOrderService.getWorkOrder(dataSet).subscribe((res: any) => {
      this.isLoading = false;
      if(exportFlag) {
        let data = res['output']?.fseInboxResponseList?.map((i: any) => ({ ...i, selcetedFse: null }));
        this.downloadExcel(data);
      } else {
        this.tabledata = res['output']?.fseInboxResponseList;      
        this.filteredValues = this.tabledata;
        this.commonService.setCountChange(res['output'].countResponce);
        this.totalRecords = res['output']?.totalRecords || 0;
        // this.commonService.setSingleCountChange(res['output']?.countResponce, 'rejected');      
        this.originalTableData = cloneDeep(this.tabledata);
      }
    }, error => {
      this.tabledata = [];
    })
    this.subscriptions.push(subscription);
  }

  resetPagination() {
    this.pageNo = 0;
    this.totalRecords = 0;
  }

  paginate(event: any) {
    let previousPage = this.pageNo;
    if(!sessionStorage.getItem('appliedFilter')) {
      this.first = event.first;
      this.pageNo = event.first/event.rows;
      this.pageSize = event.rows;
      this.sortBy = event.sortField;
      this.sortOrder = event.sortOrder;

    }
    sessionStorage.removeItem('appliedFilter');
    if((previousPage == this.pageNo && this.tabledata.length)) {
      this.customSort(event);
    } else {
      this.getTableData(); 
    }
  }

  applyfilter(value: any, status: any, contains: any) {
    this.dt1.filter(value, status, contains)
  }

  applyFSEfilter(value: any, status: any, contains: any) {
    // this.dt1.filter(value.code ?? value.techId, status, contains);
    this.getTableData();
  }

  applyCombineFilter(value: any, contains: any) {
    // this.dt1.filterGlobal(value, contains);
    this.getTableData();
  }

  applyDropdownfilter(value: any, status: any, contains: any) {
    // if (status === 'country') {
    //   this.vendorFilter = '';
    //   this.subVendorFilter = '';
    //   this.applyDropdownfilter(this.vendorFilter, 'primaryVendor', 'contains');
    //   this.applyDropdownfilter(this.subVendorFilter, 'serviceProviderId', 'contains');
    // } else if (status === 'primaryVendor') {
    //   this.subVendorFilter = '';
    //   this.applyDropdownfilter(this.subVendorFilter, 'serviceProviderId', 'contains');
    // }
    // this.dt1.filter(value, status, contains)
    this.getTableData();
  }

  onChange(date: any) {
    if (date.startDate && date.endDate) {
      try {
        this.getstartdate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
        this.getenddate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');
        this.getTableData();
      } catch (e) { }
    }
  }

  reset() {
    this.filterFSE = '';
    this.combinedFilter = '';
    this.priorityFilter = '';
    this.countryFilter = '';
    this.vendorFilter = '';
    this.subVendorFilter = '';
    // this.applyCombineFilter(this.combinedFilter, 'contains');
    // this.applyDropdownfilter(this.priorityFilter, 'priority', 'contains');
    // this.applyDropdownfilter(this.countryFilter, 'country', 'contains');
    // this.applyDropdownfilter(this.vendorFilter, 'primaryVendor', 'contains');
    // this.applyDropdownfilter(this.subVendorFilter, 'serviceProviderId', 'contains');
    // this.applyFSEfilter(this.filterFSE, 'fseDropdownResponse.techId', 'contains');
    this.getstartdate = moment().subtract(2, 'months').format('YYYY-MM-DD');
    this.getenddate = formatDate(new Date(), 'yyyy-MM-dd', 'en');
    this.getdefaultDate = (formatDate(this.getstartdate, 'yyyy/MM/dd', 'en') + '-' + formatDate(this.getenddate, 'yyyy/MM/dd', 'en'));
    this.calenderDate = '';
    this.getTableData();
  }

  successNotify(event: boolean) {
    this.fseDialog = false;
    this.woItemDetail = {};
    this.getTableData();
  }

  hideFseDialog(event: boolean) {
    this.fseDialog = false;
    this.woItemDetail = {};
    this.tabledata = cloneDeep(this.originalTableData);
    this.changeDetector.detectChanges();
  }

  assignFSE(item: any) {
    if (item.fseDropdownResponse !== null) {
      this.fseDialog = true;
      let profiencyMatch: boolean = false;
      if (item.fseDropdownResponse.proficiency !== null && item.proficiency !== null)
        switch (item.proficiency.toLowerCase()) {
          case ("core"):
            profiencyMatch = (item.fseDropdownResponse.proficiency.toLowerCase() == "master") ||
              (item.fseDropdownResponse.proficiency.toLowerCase() == "elite") ||
              (item.fseDropdownResponse.proficiency.toLowerCase() == "advanced+") ||
              (item.fseDropdownResponse.proficiency.toLowerCase() == "advanced") ||
              (item.fseDropdownResponse.proficiency.toLowerCase() == "core+") ||
              (item.fseDropdownResponse.proficiency.toLowerCase() == "core") ? true : false
            break;
          case ("core+"):
            profiencyMatch = (item.fseDropdownResponse.proficiency.toLowerCase() == "master") ||
              (item.fseDropdownResponse.proficiency.toLowerCase() == "elite") ||
              (item.fseDropdownResponse.proficiency.toLowerCase() == "advanced+") ||
              (item.fseDropdownResponse.proficiency.toLowerCase() == "advanced") ||
              (item.fseDropdownResponse.proficiency.toLowerCase() == "core+") ? true : false
            break;
          case ("advanced"):
            profiencyMatch = (item.fseDropdownResponse.proficiency.toLowerCase() == "master") ||
              (item.fseDropdownResponse.proficiency.toLowerCase() == "elite") ||
              (item.fseDropdownResponse.proficiency.toLowerCase() == "advanced+") ||
              (item.fseDropdownResponse.proficiency.toLowerCase() == "advanced") ? true : false
            break;
          case ("advanced+"):
            profiencyMatch = (item.fseDropdownResponse.proficiency.toLowerCase() == "master") ||
              (item.fseDropdownResponse.proficiency.toLowerCase() == "elite") ||
              (item.fseDropdownResponse.proficiency.toLowerCase() == "advanced+") ? true : false
            break;
          case ("elite"):
            profiencyMatch = (item.fseDropdownResponse.proficiency.toLowerCase() == "master") ||
              (item.fseDropdownResponse.proficiency.toLowerCase() == "elite") ? true : false
            break;
          case ("master"):
            profiencyMatch = (item.fseDropdownResponse.proficiency.toLowerCase() == "master") ? true : false
            break;
          case ("others"):
            profiencyMatch = (item.selcetedFse.proficiency.toLowerCase() == "others") ? true : false
            break;
        }
      //profiencyMatch = (item.fseDropdownResponse.proficiency.toLowerCase() == item.proficiency.toString().toLowerCase()) ? true : false;
      this.woItemDetail = { ...item, profiencyMatch: profiencyMatch, searchReqtype: this.searchReqtype };
    } else {
      this.fseDialog = false;
      this.woItemDetail = {};
    }
  }

  /**Get Reason list **/
  getReasonList() {
    this.reasonList = [];
    const subscription = this.workOrderService.getReasonList('Reschedule').subscribe((res: any) => {
      this.reasonList = res && res['output'] ? res['output'] : [];
    })
    this.subscriptions.push(subscription);
  }

  rescheduleDate(item: any) {
    this.rescheduleDialog = true;
    this.rescheduleItem = { ...item, searchReqtype: this.searchReqtype };
  }

  rescheduleSuccessNotify(event: boolean) {
    this.rescheduleDialog = false;
    this.rescheduleItem = {};
    this.getTableData();
  }

  hideRescheduleDialog(event: boolean) {
    this.rescheduleDialog = false;
    this.rescheduleItem = {};
  }

  customSort(event: any) {
    this.tabledata!.sort((data1: any, data2: any) => {
      if (event.sortField === 'createdDateAndTime' || event.sortField === 'scheduledDateAndTime' || event.sortField === 'updatedOn' || event.sortField === 'partDeliveredDateAndTime' || event.sortField === 'releaseDateAndTime') {
        data1 = { ...data1, [event.sortField]: data1[event.sortField].replace('.', ':') };
        data2 = { ...data2, [event.sortField]: data2[event.sortField].replace('.', ':') }
        let value1 = (data1[event.sortField] && data1[event.sortField].toUpperCase() === 'NA') ? null : moment(data1[event.sortField]);
        let value2 = (data2[event.sortField] && data2[event.sortField].toUpperCase() === 'NA') ? null : moment(data2[event.sortField]);
        let result = null;

        if (value1 == null && value2 != null)
          result = -1;
        else if (value1 != null && value2 == null)
          result = 1;
        else if (value1 == null && value2 == null)
          result = 0;
        else
          result = moment(value1).isBefore(value2) ? -1 : (moment(value1).isAfter(value2)) ? 1 : 0;

        return (event.sortOrder! * result);
      } else {
        let value1 = event.sortField === 'assignedFse' ? data1.fseDropdownResponse.fseFullName +
          ' - ' + data1.fseDropdownResponse.techId : data1[event.sortField!];
        let value2 = event.sortField === 'assignedFse' ? data2.fseDropdownResponse.fseFullName +
          ' - ' + data2.fseDropdownResponse.techId : data2[event.sortField!];
        let result = null;

        if (value1 == null && value2 != null)
          result = -1;
        else if (value1 != null && value2 == null)
          result = 1;
        else if (value1 == null && value2 == null)
          result = 0;
        else if (typeof value1 === 'string' && typeof value2 === 'string')
          result = value1.localeCompare(value2);
        else
          result = (value1 < value2) ? -1 : (value1 > value2) ? 1 : 0;

        return (event.sortOrder! * result);
      }
    });
  }

  detailspage(item: any) {
    let filter = {
      calenderDate: this.calenderDate,
      combinedFilter: this.combinedFilter,
      priorityFilter: this.priorityFilter,
      countryFilter: this.countryFilter,
      vendorFilter: this.vendorFilter,
      subVendorFilter: this.subVendorFilter,
      filterFSE: this.filterFSE,
      pageNo: this.pageNo,
      pageSize: this.pageSize,
    }
    sessionStorage.setItem('appliedFilter', JSON.stringify(filter));
    this.commonService.setData('workorderDetails', { ...item, searchReqtype: this.searchReqtype, filterDates: {startDate: this.getstartdate, endDate: this.getenddate}  });
    this.router.navigate(['home/work-order/details']);
  }

  onFilter(event?: any) {
    this.filteredValues = event.filteredValue;
  }

  /**Download Excel */
  downloadExcel(filteredValues: any[]) {
    this.reportData = [];
    let columnList = filteredValues.length ? Object.keys(filteredValues[0]) : [];
    let keys = ['fseDelayedList', 'fseDropdownResponse', 'fseId', 'updatedByFullName' ,'dueCase', 'status', 'msdStatusLabel', 'soId', 'serviceReport', 'selcetedFse']
    for(let key of columnList) {
      if(!this.columns.find((data: any) => data.field === key) && !keys.includes(key)) {
        this.columns.push({ field: key, header: `${this.getFormatedLabel(key)}`, width: '120px', tooltip: key });
      }
    }
    for(let row of filteredValues) {
      let technician = row?.fseDropdownResponse?.fseFullName;
      let technicianId = row?.fseDropdownResponse?.leapId ? row.fseDropdownResponse.leapId : row?.fseDropdownResponse?.techId;
      let techName = technician + ' - ' + technicianId;
      let exportObj: any = {};
      for(let column of this.columns) {
        if(column.field === 'assignedFse') {
          exportObj[this.translateService.instant(column.header)] = techName;
        } else {
          exportObj[this.translateService.instant(column.header)] = column?.export ? row[column.export] : row[column.field];
        }
      }
      this.reportData.push(exportObj);
    }
    this.commonService.exportAsExcelFile(this.reportData, 'WO Report');

  }

  getFormatedLabel(key: string) {
    return key.replace(/(?!^)([A-Z]|\d+)/g, " $1");
  }

  fetchPartDetails(rowData: any) {
    const tooltip = this.tooltipRefs[rowData.soNumber];
    if (tooltip.isOpen()) {
      tooltip.close();
    } else {
      this.partData = [];
      const tooltip = this.tooltipRefs[rowData.soNumber];
      if (tooltip) tooltip.open();
      this.isLoadingPopup = true;
      let body = {
        requestType: this.searchReqtype,
        userName: this.userName,
        workOrder: rowData.soNumber
      }
      const subscription = this.workOrderService.getPartDetails(body).subscribe((res: any) => {
        this.isLoadingPopup = false;
        this.partData = res.output;
      })
      this.subscriptions.push(subscription);
    }
  }

  ngAfterViewChecked(): void {
    this.tooltipRefs = {};
    this.partTooltips.forEach(tooltip => {
      this.tooltipRefs[tooltip._elementRef.nativeElement.id] = tooltip;
    });
  }

  addRemoveColumns() {
    if(this.tabledata.length) {
      this.editColumns = true;
      this.columnList = Object.keys(this.tabledata[0]);
      this.columnList.push('assignedFse');
    }
  }

  hideEditColumnDialog(event: any) {
    this.editColumns = false;
  }

  updateTableColumns(columns: any) {
    this.cols = columns;
    this.editColumns = false;
  }

  cancelAllRequests() {
    if (!this.subscriptions) {
      return;
    }
    this.subscriptions.forEach(s => s.unsubscribe());
    this.subscriptions = [];
  }

  ngOnDestroy() {
   this.cancelAllRequests(); 
  }
  
}
