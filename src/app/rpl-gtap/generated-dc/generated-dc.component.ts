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
import printJS from 'print-js';
import Swal from 'sweetalert2';
import { GTAP_URL, PORTAL_SERVICE } from 'src/app/core/constants/apiUrl.constants';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-generated-dc',
  templateUrl: './generated-dc.component.html',
  styleUrls: ['./generated-dc.component.scss']
})
export class GeneratedDcComponent {

  protected subscriptions: Subscription[] = [];
  userName: string | null = sessionStorage.getItem('userName');
  role: string | null = sessionStorage.getItem('role') ?? 'NA';
  roleType: string | null = sessionStorage.getItem('roleType') ?? 'NA';
  country: string | null = sessionStorage.getItem('country') ?? 'NA';
  region: string | null = sessionStorage.getItem('region') ?? 'NA';

  statusCode: any = statusCode;
  commonMessages: any = Common;
  woTable: any = GTAP_TABLE;
  columns: any = JSON.parse(JSON.stringify(this.woTable.GENERATED_DC));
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

  today: any = new Date();
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }

  getMinDate(): any {
    return formatDate(<any>moment().subtract(2, 'months'), 'yyyy-MM-dd', 'en');
  }

  cols: any[] = JSON.parse(JSON.stringify(this.woTable.GENERATED_DC));
  isLoadingPopup: boolean = false;
  isLoading: boolean = false;
  showDetailView: boolean = false;
  searchReqtype: string = 'Generated';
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
  selectedWO: any;
  awbNo = ''
  oldLanguage: any
  closeResult = '';
  showDcDialog = false;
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

  onPasteCombineFilter(event: ClipboardEvent) {
    event.preventDefault();
    this.combinedFilter = event.clipboardData?.getData('text') || '';
    this.combinedFilter = this.combinedFilter.trim();
    this.getTableData();
  }

  getTableData(exportFlag?: boolean) {
    this.combinedFilter = this.combinedFilter ? this.combinedFilter.replace(/\s+/g, '').trim() : '';
    this.saveFilter();
    this.isLoading = true;
    const dataSet: any = {
      fromDate: this.getstartdate,
      toDate: this.getenddate,
      role: this.role,
      userName: this.userName,
    };
    const subscription = this.gTapService.getGeneratedDCs(dataSet).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.modalService.dismissAll();
        if (exportFlag) {
          let data = res?.['output'] || [];
          this.downloadExcel(data);
        } else {
          this.tabledata = res?.['output'] || [];
          this.filteredValues = this.tabledata;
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
    if ((previousPage == this.pageNo && prevPageSize == this.pageSize && this.tabledata.length)) {
      this.customSort(event);
    } else {
      this.getTableData();
    }
  }

  applyCombineFilter(event: KeyboardEvent) {
    if (event.key === 'Enter' || !this.combinedFilter) {
      this.combinedFilter = this.combinedFilter ? this.combinedFilter.trim() : '';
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
          // this.getTableData();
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

  onFilter(event?: any) {
    this.filteredValues = event.filteredValue;
  }

  /**Download Excel */
  downloadExcel(filteredValues: any[]) {

  }

  getFormatedLabel(key: string) {
    return key.replace(/(?!^)([A-Z]|\d+)/g, " $1");
  }

  onSelect(event: any) {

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

  viewDC(tabledata: any) {
    this.isLoading = true;
    this.gTapService.getPrintPDF(tabledata?.dcNo).subscribe({
      next: (res: any) => {
        if (res?.output) {
          window.open(res.output, '_blank');
        } else {
          this.toasterService.showToast(res?.message, 'error');
        }
        this.isLoading = false;

      },
      error: error => {
        this.toasterService.showToast(error?.message, 'error');
        this.isLoading = false;
      }
    })
  }

  PrintDC(tabledata: any) {
    this.isLoading = true;
    this.gTapService.getPrintPDF(tabledata?.dcNo).subscribe({
      next: (res: any) => {
        if (res?.output) {
          if (this.isMobile()) {
            window.open(res.output, '_blank');
          } else {
            printJS({
              printable: `${res.output}`,
              type: 'pdf',
              showModal: true,
              onError: () => {
                Swal.fire({
                  icon: 'warning', title: this.translateService.instant('Print Error'), text: this.translateService.instant('Error while printing, Please retry or try again later'), confirmButtonText: this.translateService.instant('Retry'), showCancelButton: true, confirmButtonColor: '#0b5ed7', allowOutsideClick: false, customClass: {
                    confirmButton: 'app-popup-positive-btn',
                    title: 'app-popup-title',
                    cancelButton: 'app-popup-negaive-btn',
                    container: 'app-popup-container'
                  }
                })
                  .then((val) => {
                    if (val.isConfirmed === true) {
                      this.PrintDC(res.output)
                    } else {
                      Swal.close();
                    }
                  })
              },
              modalMessage: this.translateService.instant('Please wait.. while fetching the DC')
            })
          }

        } else {
          this.toasterService.showToast(res?.message, 'error');
        }
        this.isLoading = false;

      },
      error: error => {
        this.toasterService.showToast(error?.message, 'error');
        this.isLoading = false;
      }
    })

  }

  isMobile(): boolean {
    return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  }

  openGeneraDCPopup(data: any) {
    this.selectedWO = {};
    this.awbNo = data.awpNo;
    this.selectedWO = {soNumbers: data.soNumbers, soLineIds: data.soLineIds, dcNo: data.dcNo};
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
