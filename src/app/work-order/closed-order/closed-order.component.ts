import { Component, OnInit, ViewChild, ChangeDetectorRef, ViewChildren, QueryList, OnDestroy } from '@angular/core';
import { formatDate } from '@angular/common';
import { Router } from '@angular/router';
import { Table } from 'primeng/table';
import * as moment from 'moment';
import { WorkOrderService } from '../service/work-order.service';
import { FseDialogComponent } from '../fse-dialog/fse-dialog.component';
import { CommonService, ToasterService } from 'src/app/core';
import { Common, WorkOrder } from 'src/app/core/constants/messages';
import { cloneDeep } from 'lodash-es';
import { SortEvent } from 'primeng/api';
import { NgbTooltip, NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { statusCode } from 'src/app/core/constants/constants';
import * as FileSaver from 'file-saver';
import { WORK_ORDER_TABLE } from '../work-order.column';
import { Subscription } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-closed-order',
  templateUrl: './closed-order.component.html',
  styleUrls: ['./closed-order.component.scss']
})
export class ClosedOrderComponent implements OnInit, OnDestroy {
  protected subscriptions: Subscription[] = [];
  userName: string | null = sessionStorage.getItem('userName');
  role: string | null = sessionStorage.getItem('role') ?? 'NA';
  country: string | null = sessionStorage.getItem('country') ?? 'NA';
  region: string | null = sessionStorage.getItem('region') ?? 'NA';
  roleType: string | null = sessionStorage.getItem('roleType') ?? 'NA';

  statusCode: any = statusCode;
  commonMessages: any = Common;
  woTable: any = WORK_ORDER_TABLE;
  columns: any = JSON.parse(JSON.stringify(this.woTable.COLUMNS));
  workOrderMessages: any = WorkOrder;
  combinedFilter: string = '';
  getstartdate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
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
    return formatDate(<any>moment().subtract(12, 'months'), 'yyyy-MM-dd', 'en');
  }
  sdmColumns = this.woTable.SDM_COLUMNS;
  defauleCols: any[] = this.woTable.DEFAULT_COLS;
  cols: any[] = [];
  isLoadingPopup: boolean = false;
  isLoading: boolean = false;
  filterFSE: any[] = [];
  fseList: any = {};
  assignedToList: any[] = [];
  tabledata = [];
  filteredValues: any[] = [];
  reportData: any[] = [];
  originalTableData = [];
  priorityFilter: any[] = [];
  priorityList: any[] = [];
  countryFilter: any[] = [];
  countryList: any[] = [];
  subVendorFilter: any[] = [];
  subVendorIdList: any[] = [];
  vendorFilter: any[] = [];
  vendorList: any[] = [];
  searchReqtype: string = 'Closed';
  woItemDetail: any = {};
  rescheduleItem: any = {};
  first = 0
  pageNo = 0;
  sortBy = 'updatedOn';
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
  showDetailView: boolean = false;
  selectedRowData: any;
  visibleAttachmentDialog = false;
  selectedWO: any;
  oldLanguage: any
  closeResult = '';
  constructor(private router: Router, private workOrderService: WorkOrderService, private commonService: CommonService, private changeDetector: ChangeDetectorRef, private toasterService: ToasterService, private translateService: TranslateService, private modalService: NgbModal,) { }

  ngOnInit(): void {
    const pageSizeData = JSON.parse(sessionStorage.getItem("FseWorkOrderPageSize") || '{}');
    this.pageSize = pageSizeData?.closedOrderTabPageSize || 20;
    let columns: any = sessionStorage.getItem('wo-saved-columns');
    if (columns) {
      this.cols = JSON.parse(columns);
    } else {
      if (this.role === 'SDM' || this.role === 'Primary Vendor' || this.role === 'Central Vendor') {
        this.cols = [...this.sdmColumns];
      } else {
        this.cols = [...this.defauleCols];
      }
    }
    let data: any = sessionStorage.getItem('appliedFilter');
    if (data) {
      let filter = JSON.parse(data);
      this.calenderDate = filter.calenderDate;
      // this.combinedFilter = filter.combinedFilter;
      this.priorityFilter = filter.priorityFilter;
      this.countryFilter = filter.countryFilter;
      this.vendorFilter = filter.vendorFilter;
      this.subVendorFilter = filter.subVendorFilter;
      this.filterFSE = filter.filterFSE
      this.pageNo = filter.pageNo;
      this.pageSize = filter.pageSize;
      this.first = this.pageNo * this.pageSize;
      this.sortOrder = filter.sortOrder;
    }
    if (!this.calenderDate?.startDate && !this.calenderDate?.endDate) {
      this.calenderDate = '';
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
    this.getFilterData();
  }

  ngDoCheck(): void {
    this.getLanguage();
  }

  ngAfterViewInit() {
    this.changeDetector.detectChanges();
  }

  getLanguage() {
    let language = localStorage.getItem('selectedLanguage') || 'en';
    if (this.oldLanguage && this.oldLanguage !== language) {
      this.getTableData();
    }
    this.oldLanguage = language;
    this.translateService.use(language);
  }

  getTranslation(key: string) {
    return this.translateService.instant(key);
  }

  getFseList() {
    if (this.workOrderService.fseList) {
      this.fseList = this.workOrderService.fseList;
      this.getAssignedToList();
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
      })
      this.subscriptions.push(subscription);
    }
  }

  getTechnicianList(subVendorId: string) {
    let list = [];
    if (this.fseList[subVendorId]) {
      let filterList = this.fseList[subVendorId];
      for (let item of filterList) {
        let data: any = {}
        data.fseUserName = item.engineerUserName;
        data.proficiency = item.engineerProficiency;
        data.fseFullName = item.engineerFullName;
        data.techId = item.engineerTechId;
        data.leapId = item.leapId;
        list.push(data);
      }
    }
    return list;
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


  /**Get the work order filter data **/
  getFilterData() {
    if (this.workOrderService.fseFilters) {
      this.priorityList = this.workOrderService.fseFilters['priorityList'] ? this.workOrderService.fseFilters['priorityList'] : [];
      this.countryList = this.workOrderService.fseFilters['countryList'] ? this.workOrderService.fseFilters['countryList'] : [];
      this.vendorList = this.workOrderService.fseFilters['vendorList'] ? this.workOrderService.fseFilters['vendorList'] : [];
      this.vendorList.sort((a, b) => a.vendorName.localeCompare(b.vendorName));
      this.subVendorIdList = this.workOrderService.fseFilters['subVendorIdList'] ? this.workOrderService.fseFilters['subVendorIdList'] : [];
      this.subVendorIdList.sort((a, b) => a.subVendorId - b.subVendorId);
      this.changeDetector.detectChanges();
    } else {
      const subscription = this.workOrderService.getWorkOrderFilter({ filterType: 'NA', role: this.role, userName: this.userName, region: this.region }).subscribe((res: any) => {
        this.priorityList = res && res['output'] && res['output']['priorityList'] ? res['output']['priorityList'] : [];
        this.countryList = res && res['output'] && res['output']['countryList'] ? res['output']['countryList'] : [];
        this.vendorList = res && res['output'] && res['output']['vendorList'] ? res['output']['vendorList'] : [];
        this.vendorList.sort((a, b) => a.vendorName.localeCompare(b.vendorName));
        this.subVendorIdList = res && res['output'] && res['output']['subVendorIdList'] ? res['output']['subVendorIdList'] : [];
        this.subVendorIdList.sort((a, b) => a.subVendorId - b.subVendorId);
        this.changeDetector.detectChanges();
      })
      this.subscriptions.push(subscription);
    }

  }

  getTableData(exportFlag?: boolean) {
    let workOrderFilter: any = JSON.parse(sessionStorage.getItem('closed-work-order-filter') || '{}');
    this.saveFilter();
    if (exportFlag) {
      let days = this.dayDiff(new Date(this.getstartdate), new Date(this.getenddate));
      if (days > 92 && (this.totalRecords > 1000)) {
        this.toasterService.showToast('The number of records has beed exceeded the maximum configured limit of 1000. Please try with 3 months date range.', 'warning');
        return
      }
    }
    this.isLoading = true;
    const dataSet: any = {
      searchReqtype: this.searchReqtype,
      fromDate: workOrderFilter.calenderDate?.startDate ? workOrderFilter.calenderDate.startDate : (this.combinedFilter && !exportFlag) ? formatDate(<any>moment().subtract(12, 'months'), 'yyyy-MM-dd', 'en') : this.getstartdate,
      toDate: workOrderFilter.calenderDate?.endDate ? workOrderFilter.calenderDate.endDate : (this.combinedFilter && !exportFlag) ? formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en') : this.getenddate,
      role: this.role,
      userName: this.userName,
      timeZone: sessionStorage.getItem('timezone'),
      region: this.region,
      pageNumber: this.pageNo,
      pageSize: this.pageSize,
      priority: this.priorityFilter.length ? this.priorityFilter : workOrderFilter.priorityFilter ? workOrderFilter.priorityFilter : [],
      country: this.countryFilter.length ? this.countryFilter : workOrderFilter.countryFilter ? workOrderFilter.countryFilter : [],
      vendorId: this.subVendorFilter.length ? this.subVendorFilter : workOrderFilter.subVendorFilter ? workOrderFilter.subVendorFilter : [],
      assignTo: this.filterFSE ? this.filterFSE : workOrderFilter.filterFSE ? workOrderFilter.filterFSE : [],
      commonSearch: this.combinedFilter.length ? this.combinedFilter.trim() : workOrderFilter.combinedFilter ? workOrderFilter.combinedFilter : '',
      exportFlag: exportFlag ? exportFlag : false,
      status: [],
      sortBy: this.sortOrder === -1 ? 'desc' : 'asc'
    };
    if (this.role === 'SDM' || this.role === 'Primary Vendor' || this.role === 'Central Vendor') {
      dataSet.vendorName = this.vendorFilter ? this.vendorFilter : workOrderFilter.vendorFilter ? workOrderFilter.vendorFilter : [];
    }
    const subscription = this.workOrderService.getWorkOrder(dataSet).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.modalService.dismissAll();
        if (exportFlag) {
          let data = res['output']?.fseInboxResponseList?.map((i: any) => ({ ...i, selcetedFse: null }));
          this.downloadExcel(data);
        } else {
          this.tabledata = res['output'].fseInboxResponseList?.map((i: any) => ({ ...i, selcetedFse: null }));
          this.commonService.setCountChange(res['output'].countResponce);
          this.workOrderService.notificationCount = res['output']?.rescheduleRejectedNotificationCount || 0;
          // this.commonService.setSingleCountChange(res['output'].countResponce, 'closed');
          this.filteredValues = this.tabledata;
          this.totalRecords = res['output']?.totalRecords || 0;
          this.originalTableData = cloneDeep(this.tabledata);
        }
      },
      error: error => {
        this.isLoading = false;
        this.toasterService.showToast(this.translateService.instant('Unable to fetch the record. Please check your internet connection or try again.'), 'error');
        this.tabledata = [];
      }
    })
    this.subscriptions.push(subscription);
  }

  dayDiff(d1: any, d2: any) {
    let Difference_In_Time =
      d2.getTime() - d1.getTime();
    let Difference_In_Days =
      Math.round
        (Difference_In_Time / (1000 * 3600 * 24));
    return Difference_In_Days;
  }

  resetPagination() {
    this.pageNo = 0;
    this.totalRecords = 0;
  }

  paginate(event: any) {
    sessionStorage.setItem('FseWorkOrderPageSize', JSON.stringify({
      ...(JSON.parse(sessionStorage.getItem('FseWorkOrderPageSize') || '{}')),closedOrderTabPageSize: event.rows
    }));
    let previousPage = this.pageNo;
    let prevPageSize = this.pageSize;
    if (!sessionStorage.getItem('appliedFilter')) {
      this.first = event.first;
      this.pageNo = event.first / event.rows;
      this.pageSize = event.rows;
      this.sortBy = event.sortField;
      this.sortOrder = event.sortOrder;
    }
    sessionStorage.removeItem('appliedFilter');
    if ((previousPage == this.pageNo && prevPageSize == this.pageSize && this.tabledata.length)) {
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

  applyDropdownfilter(value: any, status: any, contains: any) {
    if (status === 'country') {
      this.vendorFilter = [];
      this.subVendorFilter = [];
    } else if (status === 'primaryVendor') {
      this.subVendorFilter = [];
      this.getAssignedToList();
    } else if (status === 'serviceProviderId') {
      this.getAssignedToList();
    }
    // this.getTableData();
  }

  onChange(date: any) {
    if (date.startDate && date.endDate) {
      try {
        let startDate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
        let endDate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');
        if (this.getstartdate !== startDate || this.getenddate !== endDate) {
          this.getstartdate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
          this.getenddate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');
          // this.getTableData();
        }
      } catch (e) { }
    }
  }

  saveFilter() {
    let workOrderFilter: any = JSON.parse(sessionStorage.getItem('closed-work-order-filter') || '{}');
    let filter = {
      calenderDate: this.calenderDate ? this.calenderDate : workOrderFilter?.calenderDate ? workOrderFilter.calenderDate : '',
      filterFSE: this.filterFSE.length ? this.filterFSE : workOrderFilter?.filterFSE ? workOrderFilter.filterFSE : [],
      // combinedFilter: this.combinedFilter.length ? this.combinedFilter : workOrderFilter.combinedFilter ? workOrderFilter.combinedFilter : '',
      priorityFilter: this.priorityFilter.length ? this.priorityFilter : workOrderFilter?.priorityFilter ? workOrderFilter.priorityFilter : [],
      countryFilter: this.countryFilter.length ? this.countryFilter : workOrderFilter?.countryFilter ? workOrderFilter.countryFilter : [],
      vendorFilter: this.vendorFilter.length ? this.vendorFilter : workOrderFilter?.vendorFilter ? workOrderFilter.vendorFilter : [],
      subVendorFilter: this.subVendorFilter.length ? this.subVendorFilter : workOrderFilter?.subVendorFilter ? workOrderFilter.subVendorFilter : [],
    }
    sessionStorage.setItem('closed-work-order-filter', JSON.stringify(filter));
  }


  isFilterApplied() {
    let filter: any = JSON.parse(sessionStorage.getItem('closed-work-order-filter') || '{}');
    if (filter && ((filter.combinedFilter && filter.combinedFilter.length) || (filter.priorityFilter && filter.priorityFilter.length) || (filter.countryFilter && filter.countryFilter.length) ||
      (filter.vendorFilter && filter.vendorFilter.length) || (filter.subVendorFilter && filter.subVendorFilter.length) || (filter.filterFSE && filter.filterFSE.length) ||
      filter.calenderDate?.startDate)
    ) {
      return true
    }
    return false;
  }

  reset(value?: boolean) {
    this.filterFSE = [];
    this.combinedFilter = '';
    this.priorityFilter = [];
    this.countryFilter = [];
    this.vendorFilter = [];
    this.subVendorFilter = [];
    // this.applyCombineFilter(this.combinedFilter, 'contains');
    // this.applyDropdownfilter(this.priorityFilter, 'priority', 'contains');
    // this.applyDropdownfilter(this.countryFilter, 'country', 'contains');
    // this.applyDropdownfilter(this.vendorFilter, 'primaryVendor', 'contains');
    // this.applyDropdownfilter(this.subVendorFilter, 'serviceProviderId', 'contains');
    // this.applyFSEfilter(this.filterFSE, 'fseDropdownResponse.techId', 'contains');
    this.getstartdate = formatDate(new Date(), 'yyyy-MM-dd', 'en');
    this.getenddate = formatDate(new Date(), 'yyyy-MM-dd', 'en');
    this.getdefaultDate = (formatDate(this.getstartdate, 'yyyy/MM/dd', 'en') + '-' + formatDate(this.getenddate, 'yyyy/MM/dd', 'en'));
    this.calenderDate = '';
    if (value) {
      sessionStorage.removeItem('closed-work-order-filter');
      this.getTableData();
    }
  }

  customSort(event: any) {
    this.sortBy = event.sortField
    this.sortOrder = event.sortOrder;
    if (event.sortField === 'updatedOn') {
      this.getTableData();
    } else {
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
  }

  detailspage(item: any) {
    this.selectedRowData = item;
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
    this.commonService.setData('workorderDetails', { ...item, searchReqtype: this.searchReqtype, filterDates: { startDate: this.getstartdate, endDate: this.getenddate } });
    this.showDetailView = true;
    // this.router.navigate(['home/work-order/details']);
  }

  OnUploadClick(data: any) {
    this.visibleAttachmentDialog = true
    this.selectedWO = data.soNumber
  }


  onFilter(event?: any) {
    this.filteredValues = event.filteredValue;
  }

  /**Download Excel */
  downloadExcel(filteredValues: any[]) {
    this.reportData = [];
    let columnList = filteredValues.length ? Object.keys(filteredValues[0]) : [];
    let keys = ['fseDelayedList', 'fseDropdownResponse', 'fseId', 'updatedByFullName', 'dueCase', 'status', 'msdStatusLabel', 'soId', 'serviceReport', 'selcetedFse', 'rescheduleFlag']
    for (let key of columnList) {
      if (!this.columns.find((data: any) => data.field === key)) {
        this.columns.push({ field: key, header: `${this.getFormatedLabel(key)}`, width: '120px', tooltip: key });
      }
    }
    let columns = [];
    for (let column of this.columns) {
      if (!keys.includes(column.field)) {
        columns.push(column);
      }
    }
    for (let row of filteredValues) {
      let technician = row?.fseDropdownResponse?.fseFullName;
      let technicianId = row?.fseDropdownResponse?.leapId ? row.fseDropdownResponse.leapId : row?.fseDropdownResponse?.techId;
      let techName = technician + ' - ' + technicianId;
      let exportObj: any = {};
      for (let column of columns) {
        if (column.field === 'assignedFse') {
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

  downloadPDF(data: any) {
    this.isLoading = true;
    const subscription = this.workOrderService.getServiceReport(data).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        const url = res.status && res.output ? res.output : "";
        FileSaver.saveAs(url, 'serviceReport.pdf');
      },
      error: () => { this.isLoading = false; }
    })
    this.subscriptions.push(subscription);
  }

  addRemoveColumns() {
    if (this.tabledata.length) {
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

  onAttachmentConfirmation(event: any) {
    this.visibleAttachmentDialog = event;
  }

  showModalDialog(content: any) {
    let workOrderFilter: any = JSON.parse(sessionStorage.getItem('closed-work-order-filter') || '{}');
    if (workOrderFilter) {
      this.calenderDate = this.calenderDate ? this.calenderDate : workOrderFilter.calenderDate ? workOrderFilter.calenderDate : '';
      this.filterFSE = this.filterFSE.length ? this.filterFSE : workOrderFilter.filterFSE ? workOrderFilter.filterFSE : [];
      // this.combinedFilter = workOrderFilter.combinedFilter ? workOrderFilter.combinedFilter : this.combinedFilter.length ? this.combinedFilter :  '';
      this.priorityFilter = this.priorityFilter.length ? this.priorityFilter : workOrderFilter.priorityFilter ? workOrderFilter.priorityFilter : [];
      this.countryFilter = this.countryFilter.length > 0 ? this.countryFilter : workOrderFilter.countryFilter ? workOrderFilter.countryFilter : [];
      this.vendorFilter = this.vendorFilter.length ? this.vendorFilter : workOrderFilter.vendorFilter ? workOrderFilter.vendorFilter : [];
      this.subVendorFilter = this.subVendorFilter.length ? this.subVendorFilter : workOrderFilter.subVendorFilter ? workOrderFilter.subVendorFilter : [];
    }
    if (!this.calenderDate?.startDate && !this.calenderDate?.endDate) {
      this.calenderDate = '';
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

  ngOnDestroy() {
    this.cancelAllRequests();
  }
}
