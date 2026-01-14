import { Component, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { formatDate } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import * as moment from 'moment';

import { AbstractControl, UntypedFormBuilder, FormControl, UntypedFormGroup } from '@angular/forms';
import { ModalDismissReasons, NgbModal, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2';
import { LayoutService } from 'src/app/layout/layout.service';
import { ReportService } from 'src/app/_services/report.service';
import { Common } from 'src/app/core/constants/messages';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-report-tab',
  templateUrl: './report-tab.component.html',
  styleUrls: ['./report-tab.component.scss']
})

export class ReportTabComponent implements OnInit {
  commonMessages: any = Common;
  getdate: any = (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en'));
  getstartdate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  getenddate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  showCustomRangeLabel: any;
  displayModal!: boolean;
  isLoading:boolean = false;
  @ViewChild('dt1') dt1!: Table;
  ranges: any = {
    'Today': [moment(), moment()],
    'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
    'Last 7 Days': [moment().subtract(6, 'days'), moment()],
    'Last 30 Days': [moment().subtract(29, 'days'), moment()],
    'This Month': [moment().startOf('month'), moment().endOf('month')],
    'Last Month': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')]
  }
  enableCountry: boolean =false;
  reportData: any;
  today: any = new Date();
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }
  closeResult = '';
  regionsArray!: any[];
  countriesArray!: any[];
  selectedRegion: any;
  public filterForm:UntypedFormGroup;
  report: any[] =[];
  soMsnvalue!:string;
  soNum!: string;
  msnNum!: string;
  regionFlag: boolean =false;
  globalFilterFields!:any[];

  constructor(private modalService: NgbModal,
              public modalConfig: NgbModalConfig,
              public layoutservice:LayoutService,
              private formBuilder: UntypedFormBuilder,
              public route: ActivatedRoute,
              public _reportService :ReportService,
              public router: Router,
              private translateService: TranslateService) { 
              modalConfig.backdrop=false; 
              this.filterForm = this.formBuilder.group({
                calendar: '',
                so:'',
                msn: '',
                region:'',
                country: '',
                caseStatus:'',
                orderType:''
              });
  }

  ngOnInit(): void {    
    this.getReport();
    this.loadregion();
    this.getGlobalFilterFields();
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

  showModalDialog(content: any){
    this.modalService.open(content, {ariaLabelledBy: 'modal-basic-title',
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

  applyFilterGlobal($event: any, stringVal: string) {
    this.dt1.filterGlobal(($event.target as HTMLInputElement).value.trim(), 'contains');
  }

  applyfilter($event: any, status: any, contains: any){
    this.dt1.filter(($event.target as HTMLInputElement).value.trim(), status, 'contains')
  }

  onChange(date: any) {
    if (date.startDate && date.endDate) {
      try {
        this.getstartdate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
        this.getenddate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');
      } catch (e) { }
    }
  }

  changeRegion(e: any){
    const selectedVal=e.value;
    this.selectedRegion = e.value;
  if(selectedVal!==''){
    this.enableCountry=true;
    this.loadCountries(e.value);
  }else{
    this.enableCountry=false;
  }
  }

  async loadregion(){
    this.regionsArray = [];
    // let apiReq = {
    //   userName:sessionStorage.getItem('userName')
    // }
    // let apiRes = await this._reportService.getRegion(apiReq);
    this.regionsArray = JSON.parse(sessionStorage.getItem('regionList')!);
  }

  async loadCountries(region: any){
    this.countriesArray = [];
    let apiReq = {
      "region":region
    }
    let apiRes = await this._reportService.getCountries(apiReq);
    this.countriesArray = apiRes.output.countries;
  }

  /**Get the Report Data and display it in Table**/
  async getReport(){
    this.isLoading = true;
    let apiReq = {
      caseStatus: "",
      country: "",
      fromDate: this.getstartdate,
      lob: "",
      machineSerialNumber: "",
      region: 'NA',
      role: sessionStorage.getItem('role'),
      soNumber: "",
      ticketNumber: "",
      ticketStatus: "",
      timeZone: sessionStorage.getItem('timezone'),
      toDate: this.getenddate,
      userName: sessionStorage.getItem('userName'),
      orderType: ""
    }
    let apiRes = await this._reportService.getReport(apiReq);
    this.reportData = apiRes.output.reportResponse ? apiRes.output.reportResponse : [];
    this.regionFlag = apiRes.output?.regionForReport?.includes('EMEA') || false;
    this.getGlobalFilterFields();
    this.isLoading = false;
  }

  getGlobalFilterFields(){
    this.regionFlag ? this.globalFilterFields =['soNumber','ticketNumber','machineSerialNumber','warrantyStatus','region','systemType','caseStatus','caseType','ticketStatus'] : 
                            this.globalFilterFields =['soNumber','ticketNumber','machineSerialNumber','region','systemType','caseStatus','caseType','ticketStatus'];

  }

  /**Pass empty if MSN and SO have values**/
  sendSoMsnValue(event: any){
    let soNum = (this.soNum != undefined) ? this.soNum : "";
    let msnNum =(this.msnNum != undefined) ? this.msnNum : "";
    this.getdate = ((soNum != "") || (msnNum != "")) ? "": (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en'));
    this.getstartdate = ((soNum != "") || (msnNum != "")) ? "": formatDate(new Date(), 'yyyy-MM-dd', 'en');
    this.getenddate = ((soNum != "") || (msnNum != "")) ? "": formatDate(new Date(), 'yyyy-MM-dd', 'en');
  }

  async search(data:any){
    this.isLoading = true;
    this.modalService.dismissAll();
    let formValue = data.value;
    let msnformValue = (formValue.msn == undefined) ? "":formValue.msn;
    let soformValue = (formValue.so == undefined) ? "":formValue.so;
    let apiReq = {
      caseStatus: "",
      country: formValue.country,
      fromDate: this.getstartdate,
      lob: "",
      machineSerialNumber: msnformValue,
      region: formValue.region ? formValue.region : 'NA',
      role: sessionStorage.getItem('role'),
      soNumber: soformValue,
      ticketNumber: "",
      ticketStatus: formValue.caseStatus,
      timeZone: sessionStorage.getItem('timezone'),
      toDate: this.getenddate,
      userName:sessionStorage.getItem('userName'),
      orderType: formValue.orderType
    }
    let apiRes = await this._reportService.getReport(apiReq);
    this.reportData = apiRes.output.reportResponse ? apiRes.output.reportResponse : [];
    this.regionFlag = apiRes.output?.regionForReport?.includes('EMEA') || false;
    this.getGlobalFilterFields();
    if(apiRes.status == false){
      Swal.fire({
        text: apiRes.message,
        icon: 'error',
        confirmButtonColor: '#1D9BF0',
      })
    }
    this.isLoading = false;
  }

   /**Download Excel */
   async downloadExcel(){
    if(this.reportData != ""){
      for(let i in this.reportData){
        var ReportRowData = this.reportData[i];
        let obj: any = {};
        obj[this.translateService.instant('SO#')] = ReportRowData.soNumber;
        obj[this.translateService.instant('Ticket')] = ReportRowData.ticketNumber;
        obj[this.translateService.instant('MSN#')] = ReportRowData.machineSerialNumber;
        obj[this.translateService.instant('Ticket Status')] = ReportRowData.ticketStatus;
        obj[this.translateService.instant('FSE Name')] = ReportRowData.engineerFullName;
        obj[this.translateService.instant('Vendor Type')] = ReportRowData.lob;
        obj[this.translateService.instant('Region')] = ReportRowData.region;
        obj[this.translateService.instant('City')] = ReportRowData.city;
        obj[this.translateService.instant('Country Code')] = ReportRowData.countryCode;
        obj[this.translateService.instant('Case Type')] = ReportRowData.caseType  ;
        obj[this.translateService.instant('Case Status')] = ReportRowData.caseStatus;
        obj[this.translateService.instant('Requested Date & Time')] = ReportRowData.requestDateTime;
        obj[this.translateService.instant('Requested By')] = ReportRowData.requestedBy;
        obj[this.translateService.instant('Service Completed By')] = ReportRowData.serviceCompletedBy;
        
        if(this.regionFlag) obj[this.translateService.instant("Warranty")] = ReportRowData.warrantyStatus;
        this.report.push(obj);
      }
      this._reportService.exportAsExcelFile(this.report, 'Report');
    }
    else{
      this.report = [];
      this._reportService.exportAsExcelFile(this.report, 'Report');
    }
    
  }

  async detailspage(soNumber:any,flowType:any,ticketNumber:any){
    sessionStorage.setItem('SoNo', soNumber);
    sessionStorage.setItem('flowType', flowType);
    sessionStorage.setItem('ticketNumber', ticketNumber);
    /* let data = {
      soNumber:soNumber,
      flowType:flowType,
      ticketNumber:ticketNumber
    }
    this._commonService.passDetailsValue(data); */
    this.router.navigate(['/home/report/report-tab/details']);
  }

  ngOnDestroy(): void {
    this.modalService.dismissAll();
  }

}
