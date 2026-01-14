import { Component, OnInit, ViewChild, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { formatDate } from '@angular/common';
import { Table } from 'primeng/table';
import * as moment from 'moment';
import { ModalDismissReasons, NgbModal, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import { AbstractControl, UntypedFormBuilder, FormControl, UntypedFormGroup } from '@angular/forms';

import { CommonService } from 'src/app/core';
import { OowReportService } from 'src/app/report/service';
import { Common } from 'src/app/core/constants/messages';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-oow-report',
  templateUrl: './oow-report.component.html',
  styleUrls: ['./oow-report.component.scss']
})
export class OowReportComponent implements OnInit {
  commonMessages: any = Common;
  filterForm!: UntypedFormGroup;
  getstartdate: any =  moment().subtract(1, 'months').format('YYYY-MM-DD'); //formatDate(new Date(), 'yyyy-MM-dd', 'en')
  getenddate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  
  isLoading:boolean = false;
  closeResult = '';
  @ViewChild('dt1') dt1!: Table;
  ranges: any = {
    'Today': [moment(), moment()],
    'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
    'Last 7 Days': [moment().subtract(6, 'days'), moment()],
    'Last 30 Days': [moment().subtract(29, 'days'), moment()],
    'This Month': [moment().startOf('month'), moment().endOf('month')],
    'Last Month': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')]
  }
  getdefaultDate!: string;
  today: any = new Date();
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }
  reportData: any[] = [];
  cols: any[] = [
      { field: 'soNumber', header: 'Work Order', width: '150px' },
      { field: 'oowTicketNumber', header: 'Ticket', width: '200px' },
      { field: 'machineSerailNumber', header: 'MSN', width: '150px' },
      { field: 'partNumber', header: 'Part Number', width: '150px' },
      { field: 'caseType', header: 'Case Type', width: '150px' },
      { field: 'caseStatus', header: 'Case Status', width: '120px' },
      { field: 'city', header: 'City', width: '120px' },
      { field: 'region', header: 'Region', width: '100px' },
      { field: 'country', header: 'Country', width: '100px' },
      { field: 'ticketStatus', header: 'Ticket Status', width: '150px' }
  ];
  oowReportExcel!: any;
  postData:any  = {
	  ciscoUserId: "",
	  status: "",
	  fromDate: this.getstartdate,
	  toDate: this.getenddate,
	  caseType: "CISCO",
	  soNumber: "",
	  ticketNo: "",
	  ticketStatus: ""
  }
  filterData:any = {
	calendar: (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en')),
	soNumber: '',
	ticketNo: ''
  }
  constructor(private commonService: CommonService, private oowReportService: OowReportService, private changeDetector: ChangeDetectorRef,
  	private modalService: NgbModal, public modalConfig: NgbModalConfig, private formBuilder: UntypedFormBuilder, private translateService: TranslateService) {
	modalConfig.backdrop = false;
  }

  ngOnInit(): void {
  	this.getReport();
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
  
  reset(){
	this.filterData = {
		calendar: (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en')),
		soNumber: '',
		ticketNo: ''
	}
	this.postData.soNumber = '';
	this.postData.ticketNo = '';
	this.postData.fromDate =  this.getstartdate,//moment().subtract(1, 'months').format('YYYY-MM-DD');
	this.postData.toDate = this.getenddate,
	this.getReport();
  }
  
  /**Get the Report Data and display it in Table **/
  getReport() {
    this.isLoading = true;
    this.reportData = [];
    this.oowReportService.getOOWReport(this.postData).subscribe((res) => {
      this.reportData = res.Output.map((item: any) => ({
         soNumber: item.soNumber, 
         oowTicketNumber: item.oowTicketNumber, 
         machineSerailNumber: item.machineSerailNumber, 
         partNumber: item.partNumber, 
         caseType: item.caseType, 
         caseStatus: item.caseStatus,
         city: item.city, 
         region: item.region, 
         country: item.country, 
         ticketStatus: item.ticketStatus,
         quotationRegenerated: item.quotationGeneratedDate + ' ' + item.quotationGeneratedTime,
         repairCompleted: item.repairCompletedDate
      }));
      this.isLoading = false;
      this.changeDetector.detectChanges();
    }, err => {
          Swal.fire({
            text: this.translateService.instant('Something Went Wrong'),
            icon: 'error',
            confirmButtonColor: '#1D9BF0',
          })
          this.isLoading = false;
    });
  }
  
  /** Filter data */
  filterReport(formValue:any){
	this.modalService.dismissAll();
	this.postData.soNumber = formValue?.soNumber ? formValue.soNumber : '';
	this.postData.ticketNo = formValue?.ticketNo ? formValue.ticketNo : '';
	this.postData.fromDate = this.getstartdate;
	this.postData.toDate = this.getenddate;
	this.getReport();
  }
  updateWorkout(event: any){
    alert(event);
  }
  
  /** Download excel */
  exportToExcel(){
  	this.oowReportExcel = this.reportData.map(x => {
      let obj: any = {};
      obj[this.translateService.instant('SO#')] = x.soNumber;
      obj[this.translateService.instant('Ticket Number')] = x.oowTicketNumber;
      obj[this.translateService.instant('MSN')] = x.msnNumber;
      obj[this.translateService.instant('Part Number')] = x.partNumber;
      obj[this.translateService.instant('Case Type')] = x.caseType;
      obj[this.translateService.instant('Case Status')] = x.caseStatus;
      obj[this.translateService.instant('City')] = x.city;
      obj[this.translateService.instant('Region')] = x.region;
      obj[this.translateService.instant('Counttry')] = x.country;
      obj[this.translateService.instant('Ticket Status')] = x.ticketStatus;
      obj[this.translateService.instant('Quotation Regenerated Date')] = x.quotationRegenerated;
      obj[this.translateService.instant('Repair Complete Date')] = x.repairCompleted;
      return obj;
    })
    this.commonService.exportAsExcelFile(this.oowReportExcel, 'OOW Report Details');
  }
  
  showModalDialog(content: any) {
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
  
  onChange(date: any) {
    try {
      this.getstartdate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
      this.getenddate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');
    } catch (e) {

    }
  }
  
  applyFilterGlobal($event: any, stringVal: string) {
    this.dt1.filterGlobal(($event.target as HTMLInputElement).value.trim(), 'contains');
  }
  
  applyfilter($event: any, status: any, contains: any){
    this.dt1.filter(($event.target as HTMLInputElement).value.trim(), status, 'contains')
  }

  ngOnDestroy(): void {
    this.modalService.dismissAll();
  }
  
}
