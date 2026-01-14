import { Component, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { formatDate } from '@angular/common';
import * as moment from 'moment';
import { NgbModal, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { Common } from 'src/app/core/constants/messages';
import { SbomReportService } from './sbom-report.service';
import { CommonService } from 'src/app/core';
import { SortEvent } from 'primeng/api';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-sbom-report',
  templateUrl: './sbom-report.component.html',
  styleUrls: ['./sbom-report.component.scss']
})
export class SbomReportComponent implements OnInit {
  commonMessages: any = Common;
  timeZone = sessionStorage.getItem('timezone');
  userName = sessionStorage.getItem('userName');
  region = sessionStorage.getItem('region');
  today: any = new Date();
  disabledDate: any = formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  getdate: any = (moment().subtract(3, 'months').format('DD-MMM-yyyy') + ' - ' + formatDate(new Date(), 'dd-MMM-yyyy', 'en'))
  getstartdate: any = moment().subtract(3, 'months').format('yyyy-MM-DD'); //formatDate(new Date(), 'yyyy-MM-dd', 'en');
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
  sbomReport: any[] = [];
  sbomData: any;
  isLoading: boolean = false;
  public filterForm: UntypedFormGroup;
  
  cols: any[] = [
    { field: 'ticketNumber', header: 'Ticket Number', width: '180px' },
    { field: 'validationDate', header: 'Validation Date', width: '175px' },
    { field: 'msn', header: 'MSN', width: '100px' },    
    { field: 'partNo', header: 'Defective Part Serial Number', width: '230px' },
    { field: 'fseName', header: 'FSE', width: '130px' },
    { field: 'vendorId', header: 'Vendor ID', width: '110px' },
    { field: 'vendorName', header: 'Vendor Name', width: '190px' },
    { field: 'countryCode', header: 'Country', width: '150px' },
    { field: 'mtm', header: 'MTM', width: '100px' },
    { field: 'userType', header: 'Business User', width: '140px' },
    { field: 'remarks', header: 'Remark', width: '150px' },
    { field: 'status', header: 'SBOM Result', width: '130px' }
  ];
  
  constructor(private modalService: NgbModal,
    private modalConfig: NgbModalConfig,
    private _sbomService: SbomReportService,
    private commonService: CommonService,
    private formBuilder: UntypedFormBuilder,
    private translateService: TranslateService) {
    this.filterForm = this.formBuilder.group({
      calendar: '',
      msn: '',
      vendorId: '',
      vendorName: '',
      status: ''
    });
    modalConfig.backdrop = false;
  }

  ngOnInit(): void {
    this.getSBOMReport();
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
  async getSBOMReport() {
    this.isLoading = true;
    let apiReq = {
      fromDate: this.getstartdate,
      toDate: this.getenddate,
      timeZone: this.timeZone,
      userName: this.userName,
      msn: '',
      vendorId: '',
      vendorName: '',
      status: ''
    }
	
    let apiRes = await this._sbomService.getSBOMReport(apiReq);
    this.isLoading = false;
    this.sbomData = apiRes.output;
  }

  /**Seach the data based on filter**/
  async search(data: any) {
    this.isLoading = true;
    this.modalService.dismissAll();
    let formValue = data.value;
    let apiReq = {
      fromDate: this.getstartdate,
      toDate: this.getenddate,
      timeZone: this.timeZone,
      userName: this.userName?.trim(),
      msn: formValue.msn.trim(),
      vendorId: formValue.vendorId.trim(),
      vendorName: formValue.vendorName.trim(),
      status: formValue.status.trim()
    }

    let apiRes = await this._sbomService.getSBOMReport(apiReq);
    this.sbomData = apiRes.output;
    this.isLoading = false;
  }
  /**Download Excel */
  async downloadExcel() {
    if (this.sbomData.length > 0) {
      for (let i in this.sbomData) {
        let posaRowData = this.sbomData[i];
        let obj: any = {};
        obj[this.translateService.instant('Ticket Number')] = posaRowData.ticketNumber;
        obj[this.translateService.instant('Validation Date')] = posaRowData.validationDate;
        obj[this.translateService.instant('MSN')] = posaRowData.msn;
        obj[this.translateService.instant('Defective Part Serial Number')] = posaRowData.partNo;
        obj[this.translateService.instant('FSE')] = posaRowData.fseName;
        obj[this.translateService.instant('Vendor ID')] = posaRowData.vendorId;
        obj[this.translateService.instant('Vendor Name')] = posaRowData.vendorName;
        obj[this.translateService.instant('Country')] = posaRowData.countryCode;
        obj[this.translateService.instant('MTM')] = posaRowData.mtm;
        obj[this.translateService.instant('Business User')] = posaRowData.userType;
        obj[this.translateService.instant('Remark')] = posaRowData.remarks;
        obj[this.translateService.instant('SBOM Result')] = posaRowData.status;

        this.sbomReport.push(obj)
      }
      this.commonService.exportAsExcelFile(this.sbomReport, 'SBOM Report');
    }
    else {
      this.sbomReport = [];
      this.commonService.exportAsExcelFile(this.sbomReport, 'SBOM Report');
    }

  }

  reset() {
    this.filterForm.patchValue({
	  calendar: '',
      msn: '',
      vendorId: '',
      vendorName: '',
      status: ''
    });
    if (this.filterForm.value.calendar.startDate) {
      this.filterForm.patchValue({
        calendar: (moment().subtract(3, 'months').format('yyyy-MM-DD') + ' - ' + formatDate(new Date(), 'yyyy-MM-dd', 'en'))
      })
    }
    this.getdate = (moment().subtract(3, 'months').format('DD-MMM-yyyy') + ' - ' + formatDate(new Date(), 'dd-MMM-yyyy', 'en'));
    this.getstartdate = moment().subtract(3, 'months').format('yyyy-MM-DD');
    this.getenddate = formatDate(new Date(), 'yyyy-MM-dd', 'en');
    this.search(this.filterForm)
  }
  
  customSort(event: SortEvent) {   
    event.data?.sort((data1, data2) => {
      if (event.field === 'validationDate') {
        data1 = { ...data1, [event.field]: data1[event.field].replace('.', ':') };
        data2 = { ...data2, [event.field]: data2[event.field].replace('.', ':') }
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
        let value1 =  data1[event.field!];
        let value2 =  data2[event.field!];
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
