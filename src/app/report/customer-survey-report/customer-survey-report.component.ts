import { Component, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { formatDate } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import * as moment from 'moment';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { ModalDismissReasons, NgbModal, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2';
import { LayoutService } from 'src/app/layout/layout.service';
import { Common } from 'src/app/core/constants/messages';
import { CustomerSurveyService } from './customer-survey.service';
import { ToasterService } from '../../core';
import { SortEvent } from 'primeng/api';
import { TranslateService } from '@ngx-translate/core';


@Component({
  selector: 'app-customer-survey-report',
  templateUrl: './customer-survey-report.component.html',
  styleUrls: ['./customer-survey-report.component.scss']
})
export class CustomerSurveyReportComponent {
  questions: any = {};
  commonMessages: any = Common;
  today: any = new Date();
  disabledDate: any = formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  getdate: any = (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en'));
  getstartdate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  getenddate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  showCustomRangeLabel: any;
  displayModal!: boolean;
  isLoading: boolean = false;
  @ViewChild('dt1') dt1!: Table;
  ranges: any = {
    'Today': [moment(), moment()],
    'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
    'Last 7 Days': [moment().subtract(6, 'days'), moment()],
    'Last 30 Days': [moment().subtract(29, 'days'), moment()],
    'This Month': [moment().startOf('month'), moment().endOf('month')],
    'Last Month': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')]
  }
  reportData: any;

  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }
  closeResult = '';
  public filterForm: UntypedFormGroup;
  report: any[] = [];
  woNum!: string;
  msnNum!: string;
  filters!: any;
  constructor(private modalService: NgbModal,
    public modalConfig: NgbModalConfig,
    public layoutservice: LayoutService,
    private formBuilder: UntypedFormBuilder,
    public route: ActivatedRoute,
    public customerService: CustomerSurveyService,
    public router: Router,
    private toasterService: ToasterService,
    private translateService: TranslateService
  ) {
    modalConfig.backdrop = false;
    this.filterForm = this.formBuilder.group({
      calendar: '',
      wo: '',
      msn: '',
      vendor: ''
    });
  }

  ngOnInit(): void {
    this.getFilters();
    this.getReport();
    this.filterForm.get('msn')!.valueChanges.subscribe(value => this.setDate(value.trim()));
    this.filterForm.get('wo')!.valueChanges.subscribe(value => this.setDate(value.trim()));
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

  getFilters() {
    let apiReq = {
      region: ['EMEA', 'MEA']
    }
    this.customerService.getFilters(apiReq).subscribe((res: any) => {
      if (res['status'] == true) {
        this.filters = res && res['output'] ? res['output'] : [];
        for (let x = 0; x < this.filters.questionsList.length; x++) {
          let prop = `question${x + 1}`;
          this.questions[prop] = this.filters.questionsList[x].question
        }
      } else {
        this.toasterService.showToast(res['error'], 'error');
      }
    })
  }

  setDate(value: any) {
    let woNum = this.filterForm.get('wo')!.value.trim();
    let msnNum = this.filterForm.get('msn')!.value.trim();
    this.getdate = ((woNum != "") || (msnNum != "")) ? "" : (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en'));
    this.getstartdate = ((woNum != "") || (msnNum != "")) ? "" : formatDate(new Date(), 'yyyy-MM-dd', 'en');
    this.getenddate = ((woNum != "") || (msnNum != "")) ? "" : formatDate(new Date(), 'yyyy-MM-dd', 'en');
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

  clear(value:boolean) {
    this.filterForm.patchValue({
      wo: '',
      msn: '',
      vendor: ''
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
      this.search(this.filterForm)
    }
  }

  /**Get the Report Data and display it in Table**/
  getReport() {
    this.isLoading = true;
    let apiReq = {
      fromDate: this.getstartdate,
      toDate: this.getenddate,
      msn: "",
      workOrder: "",
      vendorName: "",
      timeZone: sessionStorage.getItem('timezone'),
    }
    this.customerService.getReport(apiReq).subscribe((res: any) => {
      if (res['status'] == true) {
        this.isLoading = false;
        let response = res && res['output'] ? res['output'] : [];
        this.reportData = response.map((data: any) => {
          data.question1 = data.questionAnswer[0].answer;
          data.question2 = data.questionAnswer[1].answer;
          data.question3 = data.questionAnswer[2].answer;
          return data;
        })
      } else {
        this.isLoading = false;
        this.reportData = [];
        this.toasterService.showToast(res['message'], 'error');
      }
    })
  }

  search(data: any) {
    this.isLoading = true;
    this.modalService.dismissAll();
    let formValue = data.value;
    let msnformValue = (formValue.msn == undefined) ? "" : formValue.msn.trim();
    let woformValue = (formValue.wo == undefined) ? "" : formValue.wo.trim();
    let vendorformValue = (formValue.vendor == undefined) ? "" : formValue.vendor.trim();
    let apiReq = {
      fromDate: this.getstartdate,
      toDate: this.getenddate,
      msn: msnformValue,
      workOrder: woformValue,
      vendorName: vendorformValue,
      timeZone: sessionStorage.getItem('timezone')
    }
    this.customerService.getReport(apiReq).subscribe((res: any) => {
      if (res['status'] == true) {
        this.isLoading = false;
        let response = res && res['output'] ? res['output'] : [];
        this.reportData = response.map((data: any) => {
          data.question1 = data.questionAnswer[0].answer;
          data.question2 = data.questionAnswer[1].answer;
          data.question3 = data.questionAnswer[2].answer;
          return data;
        })
      } else {
        this.isLoading = false;
        this.reportData = [];
        this.toasterService.showToast(res['message'], 'error');
      }
    })
  };

  /**Download Excel */
  downloadExcel() {
    this.report = [];
    if (this.reportData != "") {
      for (let i in this.reportData) {
        var ReportRowData = this.reportData[i];
        let obj: any = {};
        obj[this.translateService.instant('Work Order#')] =  ReportRowData.workOrder,
        obj[this.translateService.instant('MSN#')] =  ReportRowData.msn,
        obj[this.translateService.instant('Customer Name')] =  ReportRowData.customerName,
        obj[this.translateService.instant('Email ID')] =  ReportRowData.emailId,
        obj[this.translateService.instant('FSE Name')] =  ReportRowData.fseName,
        obj[this.translateService.instant('Country')] =  ReportRowData.fseCountry,
        obj[this.translateService.instant('Region')] =  ReportRowData.region,
        obj[this.translateService.instant('Vendor Name')] =  ReportRowData.vendorName,
        obj[this.translateService.instant('Question 1')] =  ReportRowData.question1,
        obj[this.translateService.instant('Question 2')] =  ReportRowData.question2,
        obj[this.translateService.instant('Question 3')] =  ReportRowData.question3,
        obj[this.translateService.instant('Comments')] =  ReportRowData.comments,
        this.report.push(obj)
      }
      this.customerService.exportAsExcelFile(this.report, 'Report');
    }
    else {
      this.customerService.exportAsExcelFile(this.report, 'Report');
    }
  }

  customSort(event: SortEvent) {
    event.data!.sort((data1: any, data2: any) => {
      if (event.field === 'surveyGeneratedDate') {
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
