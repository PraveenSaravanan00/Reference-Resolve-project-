import { Component, OnInit, ViewChild, ChangeDetectorRef, QueryList, ViewChildren, OnDestroy } from '@angular/core';
import { formatDate } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Table } from 'primeng/table';
import { WorkOrderService } from '../service';
import { CommonService, ToasterService } from 'src/app/core';
import * as moment from 'moment';
import { Common, WorkOrder } from 'src/app/core/constants/messages';
import { SortEvent } from 'primeng/api';
import { NgbTooltip, NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { statusCode } from 'src/app/core/constants/constants';
import { WORK_ORDER_TABLE } from '../work-order.column';
import { Subscription } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-new-order',
  templateUrl: './new-order.component.html',
  styleUrls: ['./new-order.component.scss']
})
export class NewOrderComponent implements OnInit, OnDestroy {
  protected subscriptions: Subscription[] = [];
  userName: string | null = sessionStorage.getItem('userName');
  role: string | null = sessionStorage.getItem('role') ?? 'NA';
  roleType: string | null = sessionStorage.getItem('roleType') ?? 'NA';
  country: string | null = sessionStorage.getItem('country') ?? 'NA';
  region: string | null = sessionStorage.getItem('region') ?? 'NA';

  statusCode: any = statusCode;
  commonMessages: any = Common;
  woTable: any = WORK_ORDER_TABLE;
  columns: any = JSON.parse(JSON.stringify(this.woTable.COLUMNS));
  workOrderMessages: any = WorkOrder;
  combinedFilter: string = '';
  partData: any;
  getstartdate: any = moment().subtract(2, 'months').format('YYYY-MM-DD');
  getenddate: any = moment().add(1, 'months').format('YYYY-MM-DD');
  calenderDate!: any;
  getdefaultDate = (formatDate(this.getstartdate, 'yyyy/MM/dd', 'en') + '-' + formatDate(this.getenddate, 'yyyy/MM/dd', 'en'));
  getSlaStartDate: any = moment().subtract(1, 'months').format('YYYY-MM-DD');
  getSlaEndDate: any = moment().add(1, 'months').format('YYYY-MM-DD');
  getDefaultSlaDate = (formatDate(this.getSlaStartDate, 'yyyy/MM/dd', 'en') + '-' + formatDate(this.getSlaEndDate, 'yyyy/MM/dd', 'en'));
  ranges: any = {
    'Today': [moment(), moment()],
    'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
    'Last 7 Days': [moment().subtract(6, 'days'), moment()],
    'Last 30 Days': [moment().subtract(29, 'days'), moment()],
    'This Month': [moment().startOf('month'), moment().endOf('month')]
  }
  slaDateRange: any = {
    'Today': [moment(), moment()],
    'Tomorrow': [moment().add(1, 'days'), moment().add(1, 'days')],
    'Next 7 Days': [moment(), moment().add(6, 'days')],
    'Last 30 Days': [moment().subtract(29, 'days'), moment()],
  }
  statusRestrictionList = ['Cancelled', 'Cancelled by Lenovo', 'Cancelled Of Settlement', 'Completed', 'Customer Cancel', 'Fixed', 'On Site', 'Closed'];
  today: any = new Date();
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }

  getMinDate(): any {
    return formatDate(<any>moment().subtract(2, 'months'), 'yyyy-MM-dd', 'en');
  }

  getSLAMaxDate(): any {
    return formatDate(<any>moment().add(1, 'months'), 'yyyy-MM-dd', 'en');
  }

  getSLAMinDate(): any {
    return formatDate(<any>moment().subtract(1, 'months'), 'yyyy-MM-dd', 'en');
  }

  isLoadingPopup: boolean = false;
  isLoading: boolean = false;
  @ViewChild('dt1') dt1!: Table;
  sdmColumns = this.woTable.SDM_COLUMNS;
  defauleCols: any[] = this.woTable.DEFAULT_COLS;
  cols: any[] = [];
  tabledata: any[] = [];
  filteredValues: any[] = [];
  reportData: any[] = [];
  rowIndex!: number;
  fseDialog!: boolean;
  rescheduleDialog!: boolean;
  woItemDetail: any = {};
  rescheduleItem: any = {};
  searchReqtype: string = 'NewOrders';
  fseList: any = {};
  reasonList: any[] = [];

  statusFilter: any[] = [];
  labourStatusFilter: any[] = [];
  rescheduleFilter: string = '';
  rescheduleRejected: string = '';
  statusList: any[] = [];
  labourStatusList: any[] = [];
  priorityFilter: any[] = [];
  priorityList: any[] = [];
  countryFilter: any[] = [];
  countryList: any[] = [];
  subVendorFilter: any[] = [];
  subVendorIdList: any[] = [];
  vendorFilter: any = [];
  vendorList: any[] = [];
  first = 0
  pageNo = 0;
  sortBy = 'releaseDateAndTime';
  sortOrder = -1;
  totalRecords = 0;
  pageSize = 20;
  @ViewChildren(NgbTooltip) partTooltips!: QueryList<any>;
  tooltipRefs: { [key: string]: NgbTooltip } = {};
  editColumns = false;
  columnList: string[] = []
  selectedWOList: any[] = [];
  assignMultiple: boolean = false;
  techList: any[] = []
  showAssignmentMessage = false;
  showDetailView: boolean = false;
  visibleAttachmentDialog = false;
  selectedWO: any;
  oldLanguage: any
  countResponse: any
  sla_startDate: any
  sla_endDate: any
  slaCalenderDate: any
  closeResult = '';
  constructor(private router: Router,
    private toasterService: ToasterService,
    private workOrderService: WorkOrderService,
    private commonService: CommonService,
    private changeDetector: ChangeDetectorRef,
    private translateService: TranslateService,
    private modalService: NgbModal,
    private route: ActivatedRoute) { }

  ngOnInit(): void {
    const pageSizeData = JSON.parse(sessionStorage.getItem("FseWorkOrderPageSize") || '{}');
    this.pageSize = pageSizeData?.newOrderTabPageSize || 20;
    if (this.roleType == 'DA') {
      this.router.navigate(['home/work-order/assigned']);
    }
    this.columns = this.columns.filter((data: any) => data.field !== 'completionDate' && data.field !== 'closingCode' && data.field !== 'repairNotes');
    let columns: any = sessionStorage.getItem('wo-saved-columns');
    if (columns) {
      this.cols = JSON.parse(columns);
      this.cols = this.cols.filter(data => data.field !== 'completionDate' && data.field !== 'closingCode' && data.field !== 'repairNotes');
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
      this.slaCalenderDate = '';
      this.countryFilter = filter.countryFilter;
      this.vendorFilter = filter.vendorFilter;
      this.subVendorFilter = filter.subVendorFilter;
      this.statusFilter = filter.statusFilter;
      this.labourStatusFilter = filter.labourStatusFilter,
        this.rescheduleFilter = filter.rescheduleFilter;
      this.rescheduleRejected = filter.rescheduleRejected;
      this.pageNo = filter.pageNo;
      this.pageSize = filter.pageSize;
      this.first = this.pageNo * this.pageSize;
      this.sortOrder = filter.sortOrder;
    }
    if (!this.calenderDate?.startDate && !this.calenderDate?.endDate) {
      this.calenderDate = '';
    }
    if (!this.slaCalenderDate?.startDate && !this.slaCalenderDate?.endDate) {
      this.slaCalenderDate = '';
    }
    let workorderDetails = this.commonService.getData('workorderDetails');
    if (workorderDetails?.searchReqtype === this.searchReqtype && workorderDetails?.filterDates) {
      this.getstartdate = formatDate(workorderDetails.filterDates.startDate, 'yyyy-MM-dd', 'en');
      this.getenddate = formatDate(workorderDetails.filterDates.endDate, 'yyyy-MM-dd', 'en');
      this.getdefaultDate = (formatDate(this.getstartdate, 'yyyy/MM/dd', 'en') + '-' + formatDate(this.getenddate, 'yyyy/MM/dd', 'en'));
    } else {
      this.commonService.setData('workorderDetails', {});
    }
    this.commonService.statusList.subscribe((value) => {
      this.statusList = value?.filter((item: any) => item.msdTabMenu.includes("0"));
    });
    this.getFseList();
    this.getReasonList();
    this.getFilterData();
    // this.getTableData();
    this.assignFilterByParams();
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

  saveFilter() {
    let workOrderFilter: any = JSON.parse(sessionStorage.getItem('new-work-order-filter') || '{}');
    let filter = {
      calenderDate: this.calenderDate ? this.calenderDate : workOrderFilter.calenderDate ? workOrderFilter.calenderDate : '',
      // combinedFilter: this.combinedFilter.length ? this.combinedFilter : workOrderFilter.combinedFilter ? workOrderFilter.combinedFilter : '',
      priorityFilter: this.priorityFilter.length ? this.priorityFilter : workOrderFilter?.priorityFilter ? workOrderFilter.priorityFilter : [],
       countryFilter: this.countryFilter.length ? this.countryFilter : workOrderFilter?.countryFilter ? workOrderFilter.countryFilter : [],
       vendorFilter: this.vendorFilter.length ? this.vendorFilter : workOrderFilter.vendorFilter ? workOrderFilter.vendorFilter : [],
       subVendorFilter: this.subVendorFilter.length ? this.subVendorFilter : workOrderFilter?.subVendorFilter ? workOrderFilter.subVendorFilter : [],
       statusFilter: this.statusFilter?.length ? this.statusFilter : workOrderFilter?.statusFilter ? workOrderFilter.statusFilter : [],
       labourStatusFilter: this.labourStatusFilter.length ? this.labourStatusFilter : workOrderFilter?.labourStatusFilter ? workOrderFilter.labourStatusFilter : [],
       rescheduleFilter: this.rescheduleFilter.length ? this.rescheduleFilter : workOrderFilter?.rescheduleFilter ? workOrderFilter.rescheduleFilter : '',
       rescheduleRejected: this.rescheduleRejected.length ? this.rescheduleRejected : workOrderFilter?.rescheduleRejected ? workOrderFilter.rescheduleRejected : '',
       slaCalenderDate: this.slaCalenderDate ? this.slaCalenderDate : workOrderFilter?.slaCalenderDate ? workOrderFilter.slaCalenderDate : '',
    }
    sessionStorage.setItem('new-work-order-filter', JSON.stringify(filter));
  }


  isFilterApplied() {
    let filter: any = JSON.parse(sessionStorage.getItem('new-work-order-filter') || '{}');
    if (filter && ((filter.combinedFilter && filter.combinedFilter.length) || (filter.priorityFilter && filter.priorityFilter.length > 0) || (filter.countryFilter && filter.countryFilter.length > 0) ||
      (filter.vendorFilter && filter.vendorFilter.length) || (filter.subVendorFilter && filter.subVendorFilter.length) || (filter.statusFilter && filter.statusFilter.length) ||
      (filter.labourStatusFilter && filter.labourStatusFilter.length) || filter.rescheduleFilter || filter.rescheduleRejected ||
      filter.slaCalenderDate?.startDate || filter.calenderDate?.startDate)
    ) {
      return true
    }
    return false;
  }

  reset(value?: boolean) {
    this.combinedFilter = '';
    this.priorityFilter = [];
    this.countryFilter = [];
    this.vendorFilter = [];
    this.subVendorFilter = [];
    this.statusFilter = [];
    this.labourStatusFilter = [];
    this.rescheduleFilter = '';
    this.rescheduleRejected = '',
      this.resetPagination();
    // this.applyDropdownfilter(this.statusFilter, 'status', 'contains');
    // this.applyCombineFilter(this.combinedFilter, 'contains');
    // this.applyDropdownfilter(this.priorityFilter, 'priority', 'contains');
    // this.applyDropdownfilter(this.countryFilter, 'country', 'contains');
    // this.applyDropdownfilter(this.vendorFilter, 'primaryVendor', 'contains');
    // this.applyDropdownfilter(this.subVendorFilter, 'serviceProviderId', 'contains');
    this.getstartdate = moment().subtract(2, 'months').format('YYYY-MM-DD');
    this.getenddate = moment().add(1, 'months').format('YYYY-MM-DD');
    this.getdefaultDate = (formatDate(this.getstartdate, 'yyyy/MM/dd', 'en') + '-' + formatDate(this.getenddate, 'yyyy/MM/dd', 'en'));
    this.getSlaStartDate = moment().subtract(1, 'months').format('YYYY-MM-DD');
    this.getSlaEndDate = moment().add(1, 'months').format('YYYY-MM-DD');
    this.getDefaultSlaDate = (formatDate(this.getSlaStartDate, 'yyyy/MM/dd', 'en') + '-' + formatDate(this.getSlaEndDate, 'yyyy/MM/dd', 'en'));
    this.calenderDate = '';
    this.slaCalenderDate = '';
    if (value) {
      sessionStorage.removeItem('new-work-order-filter');
      this.sla_startDate = '';
      this.sla_endDate = '';
      this.getTableData();
    }
  }

  /**Get the Report Data and display it in Table **/
  getTableData(exportFlag?: boolean) {
    this.saveFilter();
    this.isLoading = true;
    let workOrderFilter: any = JSON.parse(sessionStorage.getItem('new-work-order-filter') || '{}');
    const cal = workOrderFilter.calenderDate || {};
    const sla = workOrderFilter.slaCalenderDate || {};
    const setDateValue = (primary: any, fallback: any, current: any): any => {
      if (primary && !fallback && !current) return primary;
      if (!primary && fallback && current) return '';
      if (!primary && !fallback) return current || '';
      return current;
    };

    this.getstartdate = setDateValue(cal.startDate, sla.startDate, this.getstartdate);
    this.getenddate = setDateValue(cal.endDate, sla.endDate, this.getenddate);
    this.sla_startDate = setDateValue(sla.startDate, cal.startDate, this.sla_startDate);
    this.sla_endDate = setDateValue(sla.endDate, cal.endDate, this.sla_endDate);
    const dataSet: any = {
      searchReqtype: this.searchReqtype,
      role: this.role,
      userName: this.userName,
      timeZone: sessionStorage.getItem('timezone'),
      region: this.region,
      pageNumber: this.pageNo,
      pageSize: this.pageSize,
      priority: this.priorityFilter.length ? this.priorityFilter : workOrderFilter.priorityFilter ? workOrderFilter.priorityFilter : [],
      country: this.countryFilter.length ? this.countryFilter : workOrderFilter.countryFilter ? workOrderFilter.countryFilter : [],
      vendorId: this.subVendorFilter.length ? this.subVendorFilter : workOrderFilter.subVendorFilter ? workOrderFilter.subVendorFilter : [],
      status: this.statusFilter.length ? this.statusFilter : workOrderFilter.statusFilter ? workOrderFilter.statusFilter : [],
      labourStatus: this.labourStatusFilter.length ? this.labourStatusFilter : workOrderFilter.labourStatusFilter ? workOrderFilter.labourStatusFilter : [],
      rescheduleFlag: this.rescheduleFilter.length ? this.rescheduleFilter : workOrderFilter.rescheduleFilter ? workOrderFilter.rescheduleFilter : '',
      rescheduleRejectedFlag: this.rescheduleRejected.length ? this.rescheduleRejected : workOrderFilter.rescheduleRejected ? workOrderFilter.rescheduleRejected : '',
      commonSearch: this.combinedFilter.length ? this.combinedFilter.trim() : workOrderFilter.combinedFilter ? workOrderFilter.combinedFilter : '',
      exportFlag: exportFlag ? exportFlag : false,
      sortBy: this.sortOrder === -1 ? 'desc' : 'asc'
    };
    if (this.role === 'SDM' || this.role === 'Primary Vendor' || this.role === 'Central Vendor') {
      dataSet.vendorName = this.vendorFilter ? this.vendorFilter : workOrderFilter.vendorFilter ? workOrderFilter.vendorFilter : [];
    }
    if (!this.sla_startDate && !this.sla_endDate) {
      dataSet.fromDate = workOrderFilter.calenderDate?.startDate ? workOrderFilter.calenderDate?.startDate : this.getstartdate;
      dataSet.toDate = workOrderFilter.calenderDate?.endDate ? workOrderFilter.calenderDate?.endDate : this.getenddate
      dataSet.slaFromDate = '';
      dataSet.slaToDate = '';
    } else if (!this.getstartdate && !this.getenddate) {
      dataSet.fromDate = '';
      dataSet.toDate = '';
      dataSet.slaFromDate = workOrderFilter.slaCalenderDate.startDate ? workOrderFilter.slaCalenderDate.startDate : this.sla_startDate;
      dataSet.slaToDate = workOrderFilter.slaCalenderDate.endDate ? workOrderFilter.slaCalenderDate.endDate : this.sla_endDate;
    }
    const subscription = this.workOrderService.getWorkOrder(dataSet).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.modalService.dismissAll();
        // this.slaCalenderDate = this.slaCalenderDate ? this.slaCalenderDate : this.sla_startDate 
        // this.calenderDate = this.calenderDate ? this.calenderDate :  this.getstartdate
        if (exportFlag) {
          let data = res['output']?.fseInboxResponseList?.map((i: any) => ({ ...i, selcetedFse: null }));
          this.downloadExcel(data);
        } else {
          this.tabledata = res['output']?.fseInboxResponseList?.map((i: any) => ({ ...i, selcetedFse: null }));
          this.totalRecords = res['output']?.totalRecords || 0;
          if (this.selectedWOList.length) {
            this.selectedWOList = this.selectedWOList.filter(item => {
              return this.tabledata.find((temp: any) => temp.soNumber === item.soNumber)
            })
            this.onSelect(true);
          }
          this.workOrderService.notificationCount = res['output']?.rescheduleRejectedNotificationCount || 0;
          this.filteredValues = this.tabledata;
          this.commonService.setCountChange(res['output'].countResponce);
          this.countResponse = res['output'].countResponce;
          // this.customSort({sortField: this.sortBy, sortOrder: this.sortOrder});
        }

        // this.commonService.setSingleCountChange(res['output'].countResponce, 'newOrders');
        this.changeDetector.detectChanges();
      },
      error: error => {
        this.isLoading = false;
        this.toasterService.showToast(this.translateService.instant('Unable to fetch the record. Please check your internet connection or try again.'), 'error');
        this.tabledata = [];
      }
    })
    this.subscriptions.push(subscription);
  }

  resetPagination() {
    this.pageNo = 0;
    this.totalRecords = 0;
  }

  paginate(event: any) {
    sessionStorage.setItem('FseWorkOrderPageSize', JSON.stringify({
      ...(JSON.parse(sessionStorage.getItem('FseWorkOrderPageSize') || '{}')),newOrderTabPageSize: event.rows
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

  /**Get the work order filter data **/
  getFilterData() {
    if (this.workOrderService.fseFilters) {
      this.priorityList = this.workOrderService.fseFilters['priorityList'] ? this.workOrderService.fseFilters['priorityList'] : [];
      this.countryList = this.workOrderService.fseFilters['countryList'] ? this.workOrderService.fseFilters['countryList'] : [];
      this.vendorList = this.workOrderService.fseFilters['vendorList'] ? this.workOrderService.fseFilters['vendorList'] : [];
      this.labourStatusList = this.workOrderService.fseFilters['labourStatusList'] ? this.workOrderService.fseFilters['labourStatusList'] : [];
      this.vendorList.sort((a, b) => a.vendorName.localeCompare(b.vendorName));
      this.subVendorIdList = this.workOrderService.fseFilters['subVendorIdList'] ? this.workOrderService.fseFilters['subVendorIdList'] : [];
      this.subVendorIdList.sort((a, b) => a.subVendorId - b.subVendorId);
      this.changeDetector.detectChanges();
    } else {
      const subscription = this.workOrderService.getWorkOrderFilter({ filterType: 'NA', role: this.role, userName: this.userName, region: this.region }).subscribe((res: any) => {
        this.workOrderService.fseFilters = res && res['output'] ? res['output'] : null;
        this.priorityList = res && res['output'] && res['output']['priorityList'] ? res['output']['priorityList'] : [];
        this.countryList = res && res['output'] && res['output']['countryList'] ? res['output']['countryList'] : [];
        this.vendorList = res && res['output'] && res['output']['vendorList'] ? res['output']['vendorList'] : [];
        this.labourStatusList = res && res['output'] && res['output']['labourStatusList'] ? res['output']['labourStatusList'] : [];
        this.vendorList.sort((a, b) => a.vendorName.localeCompare(b.vendorName));
        this.subVendorIdList = res && res['output'] && res['output']['subVendorIdList'] ? res['output']['subVendorIdList'] : [];
        this.subVendorIdList.sort((a, b) => a.subVendorId - b.subVendorId);
        this.changeDetector.detectChanges();
      })
      this.subscriptions.push(subscription);
    }
  }

  /**Get the work order filter data **/
  getFseList() {
    if (this.workOrderService.fseList) {
      this.fseList = this.workOrderService.fseList;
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
        this.changeDetector.detectChanges();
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

  applyFilterGlobal($event: any) {
    this.dt1.filterGlobal(($event.target as HTMLInputElement).value, 'contains');
  }

  applyfilter($event: any, status: string) {
    this.dt1.filter(($event.target as HTMLInputElement).value, status, 'contains')
  }

  applyDropdownfilter(value: any, status: any, contains: any) {
    if (status === 'country') {
      this.vendorFilter = [];
      this.subVendorFilter = [];
    } else if (status === 'primaryVendor') {
      this.subVendorFilter = [];
    }
    // this.getTableData();
  }

  onChange(date: any, key?: any) {
    if (date.startDate && date.endDate) {
      try {
        let startDate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
        let endDate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');
        if (this.getstartdate !== startDate || this.getenddate !== endDate || this.sla_startDate !== startDate || this.sla_endDate !== endDate) {
          if (key == "SLA_COMMITTED_DATE") {
            this.sla_startDate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
            this.sla_endDate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');
            this.getstartdate = '';
            this.getenddate = '';
          } else {
            this.sla_startDate = '';
            this.sla_endDate = '';
            this.getstartdate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
            this.getenddate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');
          }
          // this.getTableData();
        }
      } catch (e) { }
    }

  }

  successNotify(event: boolean) {
    this.tabledata = this.tabledata.filter(data => data.soNumber !== this.woItemDetail.soNumber)
    if (this.countResponse?.assigned && this.countResponse?.newOrders) {
      this.countResponse.assigned = (Number(this.countResponse.assigned) + 1).toString();
      this.countResponse.newOrders = (Number(this.countResponse.newOrders) - 1).toString();
      this.commonService.setCountChange(this.countResponse);
    }
    this.fseDialog = false;
    this.woItemDetail = {};
    // this.getTableData();
  }

  hideFseDialog(event: boolean) {
    this.fseDialog = false;
    this.woItemDetail = {};
  }

  onSuccessMultiAssign(event: boolean) {
    for (let wo of this.selectedWOList) {
      this.tabledata = this.tabledata.filter(data => data.soNumber !== wo.soNumber)
    }
    if (this.countResponse?.assigned && this.countResponse?.newOrders) {
      this.countResponse.assigned = (Number(this.countResponse.assigned) + this.selectedWOList.length).toString();
      this.countResponse.newOrders = (Number(this.countResponse.newOrders) - this.selectedWOList.length).toString();
      this.commonService.setCountChange(this.countResponse);
    }
    this.assignMultiple = false;
    this.selectedWOList = [];
    // this.getTableData();
  }

  hideMultiAssignDialog(event: boolean) {
    this.assignMultiple = false;
  }

  assignFSE(item: any) {
    if (item.selcetedFse !== null) {
      this.fseDialog = true;
      let profiencyMatch: boolean = false;
      if (item.selcetedFse.proficiency !== null && item.proficiency !== null)
        switch (item.proficiency.toLowerCase()) {
          case ("core"):
            profiencyMatch = (item.selcetedFse.proficiency.toLowerCase() == "master") ||
              (item.selcetedFse.proficiency.toLowerCase() == "elite") ||
              (item.selcetedFse.proficiency.toLowerCase() == "advanced+") ||
              (item.selcetedFse.proficiency.toLowerCase() == "advanced") ||
              (item.selcetedFse.proficiency.toLowerCase() == "core+") ||
              (item.selcetedFse.proficiency.toLowerCase() == "core") ? true : false
            break;
          case ("core+"):
            profiencyMatch = (item.selcetedFse.proficiency.toLowerCase() == "master") ||
              (item.selcetedFse.proficiency.toLowerCase() == "elite") ||
              (item.selcetedFse.proficiency.toLowerCase() == "advanced+") ||
              (item.selcetedFse.proficiency.toLowerCase() == "advanced") ||
              (item.selcetedFse.proficiency.toLowerCase() == "core+") ? true : false
            break;
          case ("advanced"):
            profiencyMatch = (item.selcetedFse.proficiency.toLowerCase() == "master") ||
              (item.selcetedFse.proficiency.toLowerCase() == "elite") ||
              (item.selcetedFse.proficiency.toLowerCase() == "advanced+") ||
              (item.selcetedFse.proficiency.toLowerCase() == "advanced") ? true : false
            break;
          case ("advanced+"):
            profiencyMatch = (item.selcetedFse.proficiency.toLowerCase() == "master") ||
              (item.selcetedFse.proficiency.toLowerCase() == "elite") ||
              (item.selcetedFse.proficiency.toLowerCase() == "advanced+") ? true : false
            break;
          case ("elite"):
            profiencyMatch = (item.selcetedFse.proficiency.toLowerCase() == "master") ||
              (item.selcetedFse.proficiency.toLowerCase() == "elite") ? true : false
            break;
          case ("master"):
            profiencyMatch = (item.selcetedFse.proficiency.toLowerCase() == "master") ? true : false
            break;
          case ("others"):
            profiencyMatch = (item.selcetedFse.proficiency.toLowerCase() == "others") ? true : false
            break;
        }
      //profiencyMatch = (item.selcetedFse.proficiency.toLowerCase() == item.proficiency.toString().toLowerCase()) ? true : false;
      this.woItemDetail = { ...item, profiencyMatch: profiencyMatch, searchReqtype: this.searchReqtype };
    } else {
      this.fseDialog = false;
      this.woItemDetail = {};
    }
  }

  /**Get the work order count **/
  // getCountData() {
  //   const dataSet = {
  //     countryId: this.country,
  //     region: this.region,
  //     userName: this.userName,
  //     role: sessionStorage.getItem('role'),
  //     fromDate: moment().subtract(2, 'months').format('YYYY-MM-DD'),
  //     toDate: formatDate(new Date(), 'yyyy-MM-dd', 'en')
  //   };
  //   this.workOrderService.getWorkOrderCount(dataSet).subscribe((res: any) => {
  //     if (res && res['output']) this.commonService.setCountChange(res['output']);
  //   })
  // }

  /**Get Reason list **/
  getReasonList() {
    if (this.workOrderService.reasonList.length) {
      this.reasonList = this.workOrderService.reasonList;
    } else {
      this.reasonList = [];
      const subscription = this.workOrderService.getReasonList('Reschedule').subscribe((res: any) => {
        this.reasonList = res && res['output'] ? res['output'] : [];
        this.workOrderService.reasonList = res && res['output'] ? res['output'] : [];
      })
      this.subscriptions.push(subscription);
    }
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
    this.sortBy = event.sortField
    this.sortOrder = event.sortOrder;
    if (event.sortField === 'releaseDateAndTime') {
      this.getTableData();
    } else {
      this.tabledata!.sort((data1: any, data2: any) => {
        if (event.sortField === 'createdDateAndTime' || event.sortField === 'scheduledDateAndTime' || event.sortField === 'updatedOn' || event.sortField === 'customerReqDeliveryDate' || event.sortField === 'partDeliveredDateAndTime' || event.sortField === 'releaseDateAndTime') {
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
    let filter = {
      calenderDate: this.calenderDate,
      slaCalenderDate: this.slaCalenderDate,
      combinedFilter: this.combinedFilter,
      priorityFilter: this.priorityFilter,
      countryFilter: this.countryFilter,
      vendorFilter: this.vendorFilter,
      subVendorFilter: this.subVendorFilter,
      statusFilter: this.statusFilter,
      labourStatusFilter: this.labourStatusFilter,
      rescheduleFilter: this.rescheduleFilter,
      rescheduleRejected: this.rescheduleRejected,
      pageNo: this.pageNo,
      pageSize: this.pageSize,
      sortOrder: this.sortOrder
    }
    sessionStorage.setItem('appliedFilter', JSON.stringify(filter));
    this.commonService.setData('workorderDetails', { ...item, searchReqtype: this.searchReqtype, filterDates: { startDate: this.getstartdate, endDate: this.getenddate, slaStartDate: this.getSlaStartDate, slaEndDate: this.getSlaEndDate } });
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
    let keys = ['fseDelayedList', 'fseDropdownResponse', 'fseId', 'updatedByFullName', 'dueCase', 'status', 'msdStatusLabel', 'soId', 'serviceReport', 'selcetedFse', 'completionDate', 'closingCode', 'repairNotes', 'rescheduleFlag']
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
      let exportObj: any = {};
      for (let column of columns) {
        exportObj[this.translateService.instant(column.header)] = column?.export ? row[column.export] : row[column.field];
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

  addRemoveColumns() {
    if (this.tabledata.length) {
      this.editColumns = true;
      this.columnList = Object.keys(this.tabledata[0]);
      this.columnList = this.columnList.filter((data: any) => data !== 'completionDate' && data !== 'closingCode' && data !== 'repairNotes');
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

  ngAfterViewChecked(): void {
    this.tooltipRefs = {};
    this.partTooltips.forEach(tooltip => {
      this.tooltipRefs[tooltip._elementRef.nativeElement.id] = tooltip;
    });
  }

  cancelAllRequests() {
    if (!this.subscriptions) {
      return;
    }
    this.subscriptions.forEach(s => s.unsubscribe());
    this.subscriptions = [];
  }

  onSelect(event: any) {
    this.showAssignmentMessage = false;
    if (this.selectedWOList.length) {
      let data = this.selectedWOList[0];
      let array = this.selectedWOList.filter(item => item.serviceProviderId !== data.serviceProviderId);
      if (array.length) {
        this.showAssignmentMessage = true;
      }
    }
  }

  assignMultipleFSE() {
    this.techList = this.getTechnicianList(this.selectedWOList[0].serviceProviderId)
    this.assignMultiple = true;
  }

  onAttachmentConfirmation(event: any) {
    this.visibleAttachmentDialog = event;
  }

  checkLabourStatus(status: any) {
    return this.statusRestrictionList.includes(status)
  }

  showModalDialog(content: any) {
    if (!this.calenderDate?.startDate && !this.calenderDate?.endDate) {
      this.calenderDate = '';
    }
    if (!this.slaCalenderDate?.startDate && !this.slaCalenderDate?.endDate) {
      this.slaCalenderDate = '';
    }
    let workOrderFilter: any = JSON.parse(sessionStorage.getItem('new-work-order-filter') || '{}');
    if (workOrderFilter) {
      this.calenderDate = this.calenderDate ? this.calenderDate : workOrderFilter.calenderDate ? workOrderFilter.calenderDate : '';
      // this.combinedFilter = workOrderFilter.combinedFilter ? workOrderFilter.combinedFilter : this.combinedFilter.length ? this.combinedFilter : '';
      this.priorityFilter = this.priorityFilter.length ? this.priorityFilter : workOrderFilter.priorityFilter ? workOrderFilter.priorityFilter : [];
      this.countryFilter = this.countryFilter.length > 0 ? this.countryFilter : workOrderFilter.countryFilter ? workOrderFilter.countryFilter : [];
      this.vendorFilter = this.vendorFilter.length ? this.vendorFilter : workOrderFilter.vendorFilter ? workOrderFilter.vendorFilter : [];
      this.subVendorFilter = this.subVendorFilter.length ? this.subVendorFilter : workOrderFilter.subVendorFilter ? workOrderFilter.subVendorFilter : [];
      this.statusFilter = this.statusFilter?.length ? this.statusFilter : workOrderFilter.statusFilter ? workOrderFilter.statusFilter : [];
      this.labourStatusFilter = this.labourStatusFilter.length ? this.labourStatusFilter : workOrderFilter.labourStatusFilter ? workOrderFilter.labourStatusFilter : [];
      this.rescheduleFilter = this.rescheduleFilter.length ? this.rescheduleFilter : workOrderFilter.rescheduleFilter ? workOrderFilter.rescheduleFilter : '';
      this.rescheduleRejected = this.rescheduleRejected.length ? this.rescheduleRejected : workOrderFilter.rescheduleRejected ? workOrderFilter.rescheduleRejected : '';
      this.slaCalenderDate = this.slaCalenderDate ? this.slaCalenderDate : workOrderFilter.slaCalenderDate ? workOrderFilter.slaCalenderDate : '';
    }
    if (!this.calenderDate?.startDate && !this.calenderDate?.endDate) {
      this.calenderDate = '';
    }
    if (!this.slaCalenderDate?.startDate && !this.slaCalenderDate?.endDate) {
      this.slaCalenderDate = '';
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

  assignFilterByParams(): void {
    this.route.queryParams.subscribe((params: any) => {
      let filterData = params['filterOption'];
      if (filterData) {
        this.statusFilter.push(filterData);
        this.getTableData();
      }
    });
  }

  ngOnDestroy() {
    this.cancelAllRequests();
  }
}
