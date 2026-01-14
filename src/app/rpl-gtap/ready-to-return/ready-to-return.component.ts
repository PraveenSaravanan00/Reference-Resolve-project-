import { Component, ViewChild, ChangeDetectorRef } from '@angular/core';
import { formatDate } from '@angular/common';
import { Router } from '@angular/router';
import { Table } from 'primeng/table';
import * as moment from 'moment';
import { GtapService } from '../../_services/gtap.service';
import { Common } from 'src/app/core/constants/messages';
import { CommonService } from 'src/app/core/common.service';
import { cloneDeep } from 'lodash-es';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { statusCode } from 'src/app/core/constants/constants';
import { GTAP_TABLE } from '../gtap-column';
import { Subscription } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { ToasterService } from 'src/app/core';


@Component({
  selector: 'app-ready-to-return',
  templateUrl: './ready-to-return.component.html',
  styleUrls: ['./ready-to-return.component.scss']
})
export class ReadyToReturnComponent {

  protected subscriptions: Subscription[] = [];
  userName: string | null = sessionStorage.getItem('userName');
  role: string | null = sessionStorage.getItem('role') ?? 'NA';
  region: string | null = sessionStorage.getItem('region') ?? 'NA';
  commonMessages: any = Common;
  woTable: any = GTAP_TABLE;
  columns: any = JSON.parse(JSON.stringify(this.woTable.READY_RETURN));
  combinedFilter: string = '';
  getstartdate: any = moment().subtract(2, 'months').format('YYYY-MM-DD');
  getenddate: any = moment().add(0, 'months').format('YYYY-MM-DD');
  calenderDate!: any;
  getdefaultDate = (formatDate(this.getstartdate, 'yyyy/MM/dd', 'en') + '-' + formatDate(this.getenddate, 'yyyy/MM/dd', 'en'));
  ranges: any = {
    'Today': [moment(), moment()],
    'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
    'Last 7 Days': [moment().subtract(6, 'days'), moment()],
    'Last 30 Days': [moment().subtract(29, 'days'), moment()],
    'This Month': [moment().startOf('month'), moment().endOf('month')]
  }

  remarkList = (JSON.parse(sessionStorage.getItem('master-data') || '{}'))?.gtapRemarkStatus || [];
  today: any = new Date();
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }

  getMinDate(): any {
    return formatDate(<any>moment().subtract(2, 'months'), 'yyyy-MM-dd', 'en');
  }

  cols: any[] = JSON.parse(JSON.stringify(this.woTable.READY_RETURN));
  isLoading: boolean = false;
  showDetailView: boolean = false;
  searchReqtype: string = 'Ready';
  tabledata: any[] = [];
  filteredValues: any[] = [];
  originalTableData: any = [];
  first = 0
  pageNo = 0;
  sortBy = 'updatedOn';
  sortOrder = -1;
  totalRecords = 0;
  pageSize = 20;
  @ViewChild('dt1') dt1!: Table;
  selectedWOList: any[] = [];
  oldLanguage: any
  closeResult = '';
  clonedProducts: { [s: string]: any; } = {};
  showDcDialog: boolean = false;
  reportData: any[] = [];
  constructor(private router: Router, private toasterService: ToasterService, private gTapService: GtapService, private changeDetector: ChangeDetectorRef, private commonService: CommonService,
    private translateService: TranslateService, private modalService: NgbModal,
  ) { }

  ngOnInit(): void {
    sessionStorage.removeItem('filter');
    this.changeDetector.detectChanges();
  }

  ngDoCheck(): void {
    this.getLanguage();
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

  getTableData(exportFlag?: boolean) {
    this.combinedFilter = this.combinedFilter ? this.combinedFilter.replace(/\s+/g, '').trim() : '';
    this.saveFilter();
    this.isLoading = true;
    const dataSet: any = {
      searchReqtype: this.searchReqtype,
      fromDate: this.getstartdate,
      toDate: this.getenddate,
      commonSearch: this.combinedFilter,
      role: this.role,
      userName: this.userName,
      timeZone: sessionStorage.getItem('timezone'),
      region: this.region,
      pageNumber: this.pageNo,
      pageSize: this.pageSize,
      exportFlag: exportFlag ? exportFlag : false,
      sortBy: this.sortOrder === -1 ? 'desc' : 'asc'
    };
    const subscription = this.gTapService.getGtapWorkOrder(dataSet).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.modalService.dismissAll();
        // this.calenderDate = this.getstartdate
        if (exportFlag) {
          let data = res['output']?.fseInboxResponseList?.map((i: any) => ({ ...i, selcetedFse: null }));
          this.downloadExcel(data);
        } else {
          this.tabledata = res['output']?.fseInboxResponseList?.map((i: any) => ({ ...i, selcetedFse: null }));
          this.filteredValues = this.tabledata;
          if (this.selectedWOList.length) {
            this.selectedWOList = this.selectedWOList.filter(item => {
              return this.tabledata.find((temp: any) => temp.soLineId === item.soLineId)
            })
          }
          this.totalRecords = res['output']?.totalRecords || 0;
          this.originalTableData = cloneDeep(this.tabledata);
          this.commonService.setGtapCountChange(res['output']?.countResponse || {});
        }
      },
      error: () => {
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
    let previousPage = this.pageNo;
    let prevPageSize = this.pageSize;
    this.first = event.first;
    this.pageNo = event.first / event.rows;
    this.pageSize = event.rows;
    this.sortBy = event.sortField;
    this.sortOrder = event.sortOrder;
    if ((previousPage == this.pageNo && prevPageSize == this.pageSize && this.tabledata.length)) {
      this.customSort(event);
    } else {
      this.getTableData();
    }
  }

  onChange(date: any, key?: any) {
    if (date.startDate && date.endDate) {
      try {
        let startDate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
        let endDate = formatDate(date.endDate.subtract(0, 'day'), 'yyyy-MM-dd', 'en');
        if (this.getstartdate !== startDate || this.getenddate !== endDate) {
          this.getstartdate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
          this.getenddate = formatDate(date.endDate.subtract(0, 'day'), 'yyyy-MM-dd', 'en');
        }
      } catch (e) { }
    }
  }

  saveFilter() {
    let filter = {
      calenderDate : this.calenderDate,
      combinedFilter: this.combinedFilter,
    }
    sessionStorage.setItem('filter', JSON.stringify(filter));
  }


  isFilterApplied() {
    let filter: any = JSON.parse(sessionStorage.getItem('filter') || '{}' );
    if(filter && (filter.combinedFilter || filter.calenderDate?.startDate)
    ) {
      return true
    } 
    return false;
  }

  reset() {
    this.combinedFilter = '';
    this.getstartdate = moment().subtract(2, 'months').format('YYYY-MM-DD');
    this.getenddate = moment().add(0, 'months').format('YYYY-MM-DD');
    this.getdefaultDate = (formatDate(this.getstartdate, 'yyyy/MM/dd', 'en') + '-' + formatDate(this.getenddate, 'yyyy/MM/dd', 'en'));
    this.calenderDate = '';
    this.getTableData();
  }

  detailspage(item: any) {
    this.commonService.setData('workorderDetails', { ...item, searchReqtype: this.searchReqtype, filterDates: { startDate: this.getstartdate, endDate: this.getenddate } });
    this.showDetailView = true;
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

  /**Download Excel */
  downloadExcel(filteredValues: any[]) {
    this.reportData = [];
    for(let row of filteredValues) {
      let exportObj: any = {};
      for(let column of this.columns) {
        exportObj[this.translateService.instant(column.header)] = row[column.field];
      }
      this.reportData.push(exportObj);
    }
    this.commonService.exportAsExcelFile(this.reportData, 'GTAAP_Report');
  }

  getFormatedLabel(key: string) {
    return key.replace(/(?!^)([A-Z]|\d+)/g, " $1");
  }

  showModalDialog(content: any) {
    if(!this.calenderDate?.startDate && !this.calenderDate?.endDate) {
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

  onRowEditInit(product: any) {
    this.clonedProducts[product.soNumber] = { ...product };
  }

  onRowEditSave(product: any, index: any) {
    this.isLoading = true;
    if (product.remark !== 'Others') {
      product.remarkOthers = '';
    }
    let data = {
      soLineId: [
        product.soLineId
      ],
      role: this.role,
      userName: this.userName,
      remark: product.remark,
      remarkOthers: product.remarkOthers
    }
    const subscription = this.gTapService.updateRemark(data).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        if (res['status']) {
          this.toasterService.showToast(res?.message, 'success');
          delete this.clonedProducts[product.soNumber];
        } else {
          this.toasterService.showToast(res?.message, 'error');
          this.isLoading = false;
          setTimeout(() => {
            this.tabledata[index] = this.clonedProducts[product.soNumber];
          }, 200);
        }
      },
      error: error => {
        this.isLoading = false;
        setTimeout(() => {
          this.tabledata[index] = this.clonedProducts[product.soNumber];
        }, 200);    
        this.toasterService.showToast(error?.message, 'error');
      }
    })
  }

  onRowEditCancel(product: any, index: number) {
    setTimeout(() => {
      this.tabledata[index] = this.clonedProducts[product.soNumber];
    }, 200);

  }

  openGeneraDCPopup() {
    this.showDcDialog = true;
  }

  onDCPopupClose(event: any) {
    if(event == true) {
      this.getTableData();
    }
    this.showDcDialog = false;
  }

  ngOnDestroy() {

  }
}
