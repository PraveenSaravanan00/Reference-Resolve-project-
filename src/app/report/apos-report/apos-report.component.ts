import { formatDate } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import moment from 'moment';
import { Table } from 'primeng/table/table';
import { Subscription } from 'rxjs';
import { ManageridService } from 'src/app/_services/managerid.service';
import { CommonService, ToasterService } from 'src/app/core';
import { Common } from 'src/app/core/constants/messages';
import { WorkOrderService } from 'src/app/work-order/service';

@Component({
  selector: 'app-apos-report',
  templateUrl: './apos-report.component.html',
  styleUrls: ['./apos-report.component.scss']
})
export class AposReportComponent {

  protected subscriptions: Subscription[] = [];
  @ViewChild('dt1') dt1!: Table;
  commonMessages: any = Common;
  userList: any = [];
  isLoading: boolean = false;
  userListCache: any = [];
  statusFilter = 'Active'
  combinedFilter: string = '';
  userName: string | null = sessionStorage.getItem('userName');
  role: string | null = sessionStorage.getItem('role') ?? 'NA';
  country: string | null = sessionStorage.getItem('country') ?? 'NA';
  region: string | null = sessionStorage.getItem('region') ?? 'NA';
  timeZone: string | null = sessionStorage.getItem('timezone') ?? 'NA';
  countryFilter: string = '';
  countryList: any[] = [];
  subVendorFilter: string = '';
  subVendorIdList: any[] = [];
  vendorFilter: string = '';
  vendorList: any[] = [];
  reportData: any[] = [];
  tableHeader:any = {wo: "WO#", msn: "MSN#", fseName: "Engineer Name", vendorId: "Vendor ID", vendorName: "Vendor Name", customerName: "Customer Name", customerEmail: "Customer Email", customerMobileNo: "Customer Contact", requestedDatetime: "Requested Date/Time"}
  // pagination 
  first = 0
  pageNo = 0;
  sortBy = 'releaseDateAndTime';
  sortOrder = -1;
  totalRecords = 0;
  pageSize = 20;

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
    return formatDate(<any>moment().subtract(12, 'months'), 'yyyy-MM-dd', 'en');
  }

  constructor(
    private workOrderService: WorkOrderService,
    private commonService: CommonService,
    private toasterService: ToasterService,
    private translateService: TranslateService
  ) {
  }
  
  ngOnInit(): void {
    this.getFilterData();
    // this.getActiveEngineers();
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

  async getAPOSDate(isExport?: boolean) {
    if(isExport) {
      let  days = this.dayDiff(new Date(this.getstartdate), new Date(this.getenddate));
      if(days > 92 && (this.totalRecords > 1000)) {
       this.toasterService.showToast('The number of records has beed exceeded the maximum configured limit of 1000. Please try with 3 months date range.', 'warning');
       return
      }
     }
    this.isLoading = true;
    let data = {
      "fromDate": this.getstartdate,
      "toDate":this.getenddate,
      "role": this.role,
      "userName": this.userName?.trim(),
      "timeZone": this.timeZone,
      "region": this.region,
      "pageNumber": this.pageNo,
      "pageSize": this.pageSize,
      "commonSearch": this.combinedFilter.trim(),
      "vendorName": this.vendorFilter,
      "vendorId": this.subVendorFilter,
      "exportFlag": isExport ? true : false
      }
      const subscription =  this.workOrderService.getAPOSList(data).subscribe((apiRes: any) => {
        this.isLoading = false;
        if(isExport) {
          let data = apiRes?.output?.aposReportList ? apiRes.output.aposReportList : [];
          this.downloadExcel(data);
        } else {
          if (apiRes && apiRes?.output?.aposReportList) {
            this.userList = apiRes.output.aposReportList;
            this.totalRecords =  apiRes?.output?.count ? apiRes.output.count :  0;
            this.userListCache = JSON.parse(JSON.stringify(this.userList));
            this.isLoading = false;
          } else {
            this.userList = [];
            this.userListCache = [];
            this.isLoading = false;
          }
        }
      } , error => {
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

   /**Download Excel */
   downloadExcel(filteredValues: any[]) {
    this.reportData = [];
    // console.log(filteredValues);
    let keys = ['wo', 'msn', 'fseName','vendorId', 'vendorName', 'customerName', 'customerEmail', 'customerMobileNo', 'requestedDatetime']
    for(let row of filteredValues) {
      let exportObj: any = {};
      for(let key of keys) {
        exportObj[this.translateService.instant(this.tableHeader[key])] = row[key];
      }
      this.reportData.push(exportObj);
    }
    this.commonService.exportAsExcelFile(this.reportData, 'APOS Report');

  }

  applyfilter($event: any, status: any, contains: any) {
    this.dt1.filter(($event.target as HTMLInputElement).value.trim(), status, 'contains')
  }

  applyCombineFilter(value: any, contains: any) {
    // this.dt1.filterGlobal(value, contains);
    this.first = 0;
    this.pageNo = 0;
    this.pageSize = 20;
    this.getAPOSDate();
  }

  onChange(date: any) {
    if (date.startDate && date.endDate) {
      try {
        let startDate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
        let endDate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');
        if(this.getstartdate !== startDate || this.getenddate !== endDate) {
          this.getstartdate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
          this.getenddate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');
          this.first = 0;
          this.pageNo = 0;
          this.pageSize = 20;
          this.getAPOSDate();
        }
      } catch (e) { }
    }
  }

   /**Get the work order filter data **/
   getFilterData() {
      const subscription =  this.workOrderService.getWorkOrderFilter({ filterType: 'NA', role: this.role, userName: this.userName, region: this.region }).subscribe((res: any) => {
        this.countryList = res && res['output'] && res['output']['countryList'] ? res['output']['countryList'] : [];
        this.vendorList = res && res['output'] && res['output']['vendorList'] ? res['output']['vendorList'] : [];
        this.vendorList.sort((a, b) => a.vendorName.localeCompare(b.vendorName));
        this.subVendorIdList = res && res['output'] && res['output']['subVendorIdList'] ? res['output']['subVendorIdList'] : [];
        this.subVendorIdList.sort((a, b) => a.subVendorId - b.subVendorId);
      this.subscriptions.push(subscription);
    })
  }

  applyDropdownfilter(value: any, status: any, contains: any) {
    if (status === 'primaryVendor') {
      this.subVendorFilter = '';
    }
    this.first = 0;
    this.pageNo = 0;
    this.pageSize = 20;
    this.getAPOSDate();
  }

  applySttusfilter(statusFilter: string) {
    if(statusFilter === 'LoggedIn') {
      this.userList = this.userListCache.filter((data: any) => data.isLoggedIn === true);
    } else {
      this.userList = JSON.parse(JSON.stringify(this.userListCache));
    }
  }

  reset() {
    this.countryFilter = '';
    this.vendorFilter = '';
    this.subVendorFilter = '';
    this.statusFilter = '';
    this.combinedFilter = '';
    this.resetPagination();
    // this.applyDropdownfilter(this.statusFilter, 'status', 'contains');
    // this.applyCombineFilter(this.combinedFilter, 'contains');
    // this.applyDropdownfilter(this.priorityFilter, 'priority', 'contains');
    // this.applyDropdownfilter(this.countryFilter, 'country', 'contains');
    // this.applyDropdownfilter(this.vendorFilter, 'primaryVendor', 'contains');
    // this.applyDropdownfilter(this.subVendorFilter, 'serviceProviderId', 'contains');
    this.getstartdate = moment().subtract(2, 'months').format('YYYY-MM-DD');
    this.getenddate = formatDate(new Date(), 'yyyy-MM-dd', 'en');
    this.getdefaultDate = (formatDate(this.getstartdate, 'yyyy/MM/dd', 'en') + '-' + formatDate(this.getenddate, 'yyyy/MM/dd', 'en'));
    this.calenderDate = '';
    this.getAPOSDate();
  }

  paginate(event: any) {
    this.first = event.first;
    this.pageNo = event.first/event.rows;
    this.pageSize = event.rows;
    this.getAPOSDate(); 
  }

  resetPagination() {
    this.first = 0;
    this.pageNo = 0;
    this.totalRecords = 0;
  }
}

