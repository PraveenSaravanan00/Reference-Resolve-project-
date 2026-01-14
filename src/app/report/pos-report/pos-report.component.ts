import { Component, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { formatDate } from '@angular/common';
import * as moment from 'moment';
import { NgbModal, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { Common } from 'src/app/core/constants/messages';
import { PosReportService } from './pos-report.service';
import { SortEvent } from 'primeng/api';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-pos-report',
  templateUrl: './pos-report.component.html',
  styleUrls: ['./pos-report.component.scss']
})
export class PosReportComponent implements OnInit {
  commonMessages: any = Common;
  getdate: any = (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en'));
  getstartdate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  getenddate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  @ViewChild('dt1') dt1!: Table;
  ranges: any = {
    'Today': [moment(), moment()],
    'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
    'Last 7 Days': [moment().subtract(6, 'days'), moment()],
    'Last 30 Days': [moment().subtract(29, 'days'), moment()],
    'This Month': [moment().startOf('month'), moment().endOf('month')],
    'Last Month': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')]
  }
  posaReport!: any[];
  today: any = new Date();
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }
  posaData: any;
  isLoading: boolean = false;
  public filterForm: UntypedFormGroup;
  constructor(private modalService: NgbModal,
    public modalConfig: NgbModalConfig,
    private _posService: PosReportService,
    private formBuilder: UntypedFormBuilder,
    private translateService: TranslateService) {
    this.filterForm = this.formBuilder.group({
      calendar: '',
      customerName: '',
      msn: '',
      fseName: ''
    });
    modalConfig.backdrop = false;
  }

  ngOnInit(): void {
    this.getPOSReport();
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
  
  showModalDialog(content: any) {
    this.modalService.open(content, {
      ariaLabelledBy: 'modal-basic-title',
      windowClass: 'modalPopUpRight',
      size: 'lg',
      scrollable: true
    })
  }

  applyFilterGlobal($event: any, stringVal: string) {
    this.dt1.filterGlobal(($event.target as HTMLInputElement).value.trim(), 'contains');
  }
  applyfilter($event: any, status: any, contains: any) {
    this.dt1.filter(($event.target as HTMLInputElement).value.trim(), status, 'contains')
  }
  onChange(date: any) {
    try {
      this.getstartdate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
      this.getenddate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');
    } catch (e) {

    }
  }

  /**Get the Bulk Report Data and display it in Table **/
  async getPOSReport() {
    this.isLoading = true;
    let apiReq = {
      "fromDate": this.getstartdate,
      "toDate": this.getenddate,
      "timeZone": sessionStorage.getItem('timezone'),
      "userName": sessionStorage.getItem('userName'),
      "region": sessionStorage.getItem('region'),
      "customerName": '',
      "msn": '',
      "fseName": ''
    }
    let apiRes = await this._posService.getPOSReport(apiReq);
    this.isLoading = false;
    this.posaData = apiRes.output;
  }

  /**Seach the data based on filter**/
  async search(data: any) {
    this.isLoading = true;
    this.modalService.dismissAll();
    let formValue = data.value;
    let apiReq = {
      "fromDate": this.getstartdate,
      "toDate": this.getenddate,
      "timeZone": sessionStorage.getItem('timezone'),
      "userName": sessionStorage.getItem('userName'),
      "region": sessionStorage.getItem('region'),
      "customerName": formValue.customerName.trim(),
      "msn": formValue.msn.trim(),
      "fseName": formValue.fseName.trim()
    }
    let apiRes = await this._posService.getPOSReport(apiReq);
    this.posaData = apiRes.output;
    this.isLoading = false;
  }

  /**Download Excel */
  async downloadExcel() {
    this.posaReport = [];
    if (this.posaData != "") {
      for (let i in this.posaData) {
        let posaRowData = this.posaData[i];
        let obj: any = {};
        obj[this.translateService.instant('Ticket Number')] = posaRowData.ticketNumber,
        obj[this.translateService.instant('Customer Name')] = posaRowData.customerName,
        obj[this.translateService.instant('MSN')] = posaRowData.msn,
        obj[this.translateService.instant('Model Type')] = posaRowData.modelType,
        obj[this.translateService.instant('Customer Email ID')] = posaRowData.customerEmailId,
        obj[this.translateService.instant('Email Sent Date')] = posaRowData.customerEmailSentDate,
        obj[this.translateService.instant('FSE Name')] = posaRowData.fseName,
        obj[this.translateService.instant('FSE Email ID')] = posaRowData.fseEmailId,
        obj[this.translateService.instant('Region')] = posaRowData.region,

        this.posaReport.push(obj)
      }
      this._posService.exportAsExcelFile(this.posaReport, 'POSA Report');
    }
    else {
      this._posService.exportAsExcelFile(this.posaReport, 'POSA Report');
    }

  }

  reset(value:boolean) {
    this.filterForm.patchValue({
      customerName: '',
      msn: '',
      fseName: ''
    });
    if (this.filterForm.value.calendar.startDate) {
      this.filterForm.patchValue({
        calendar: ''
      })
    }
    this.getdate = (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en'));
    this.getstartdate = formatDate(new Date(), 'yyyy-MM-dd', 'en');
    this.getenddate = formatDate(new Date(), 'yyyy-MM-dd', 'en');
    if(value){
      this.filterForm.patchValue({
        customerName: '',
        msn: '',
        fseName: ''
      });
      this.search(this.filterForm)
    }
  }

  customSort(event: SortEvent) {
    event.data!.sort((data1: any, data2: any) => {
      if (event.field === 'customerEmailSentDate') {        
        let value1 = moment(data1[event.field]);
        let value2 = moment(data2[event.field]);
        let result = null;

        if (value1 == null && value2 != null)
          result = -1;
        else if (value1 != null && value2 == null)
          result = 1;
        else if (value1 == null && value2 == null)
          result = 0;
        else
          result = moment(value1).isBefore(value2) ? -1 : (moment(value1).isAfter(value2)) ? 1 : 0;

        return (event.order! * result);
      } else {
        let value1 = data1[event.field!];
        let value2 = data2[event.field!];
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

        return (event.order! * result);
      }
    });
  }

  ngOnDestroy(): void {
    this.modalService.dismissAll();
  }
}