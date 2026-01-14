import { Component, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { formatDate } from '@angular/common';
import { AbstractControl, UntypedFormBuilder, FormControl, UntypedFormGroup } from '@angular/forms';
import * as moment from 'moment';
import { ModalDismissReasons, NgbModal, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';

import { EmeaIbmActveUserReportService } from 'src/app/_services/emea-ibm-actve-user-report.service';
import { Common } from 'src/app/core/constants/messages';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-emea-ibm-active-user-report',
  templateUrl: './emea-ibm-active-user-report.component.html',
  styleUrls: ['./emea-ibm-active-user-report.component.scss']
})
export class EmeaIbmActiveUserReportComponent implements OnInit {
  commonMessages: any = Common;
  getdate: any = (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en'));
  getstartdate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  getenddate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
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
  public filterForm:UntypedFormGroup;
  today: any = new Date();
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }
  closeResult = '';
  emeaIbmReportData:any
  vendorsArray!: any[];
  emeaIbmReport : any[]= [];
  constructor(private modalService: NgbModal,
              public modalConfig: NgbModalConfig,
              private formBuilder: UntypedFormBuilder,
              private _emeaIbmActiveUser:EmeaIbmActveUserReportService,
              private translateService: TranslateService) {
                this.filterForm = this.formBuilder.group({
                  vendor: '',
                  status:''
                });
               }

  ngOnInit(): void {
    this.loadvendor();
    this.getEmeaIbmReport();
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
  applyfilter($event: any, status: string, contains: any){
    this.dt1.filter(($event.target as HTMLInputElement).value.trim(), status, 'contains')
  }
  onChange(date: any) {
    try {
      this.getstartdate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
      this.getenddate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');
    } catch (e) {

    }
  }

  async loadvendor(){
    this.vendorsArray = [];
    let apiReq = {
      "country": "",
      "region": sessionStorage.getItem('region'),
    }
    let apiRes = await this._emeaIbmActiveUser.getVendors(apiReq);
    this.vendorsArray = apiRes.output;
  }

  /**Get the EMEA IBM Report Data and display it in Table**/
  async getEmeaIbmReport(){
    this.isLoading = true;
    let apiReq = {
      region: sessionStorage.getItem('region'),
      status: "",
      userName: "",
      vendorName: "Mea IBM Resolve"
    }
    let apiRes = await this._emeaIbmActiveUser.getEmeaIbmReport(apiReq);
    this.emeaIbmReportData =apiRes.output;
    this.isLoading = false;
  }



  async search(data:any){
    this.isLoading = true;
    this.modalService.dismissAll();
    let formValue = data.value;
    let apiReq = {
      "region": sessionStorage.getItem('region'),
      "status": formValue.status,
      "userName": sessionStorage.getItem('userName'),
      "vendorName": formValue.vendor
    }
    let apiRes = await this._emeaIbmActiveUser.getEmeaIbmReport(apiReq);
    this.emeaIbmReportData =apiRes.output;
    this.isLoading = false;
  }

  /**Download Excel */
  async downloadExcel(){
    if(this.emeaIbmReportData != ""){
      for(let i in this.emeaIbmReportData){
        var rtvRowData = this.emeaIbmReportData[i];
        let obj: any = {};
        obj[this.translateService.instant('First Name')] = rtvRowData.fullName;
        obj[this.translateService.instant('Last Name')] = rtvRowData.fullName;
        obj[this.translateService.instant('Email')] = rtvRowData.email;
        obj[this.translateService.instant('City')] = rtvRowData.city;
        obj[this.translateService.instant('Region')] = rtvRowData.region;
        obj[this.translateService.instant('Country')] = rtvRowData.country;
        obj[this.translateService.instant('User Name')] = rtvRowData.userName;
        obj[this.translateService.instant('Status')] = rtvRowData.status;

        this.emeaIbmReport.push(obj)
      }
      this._emeaIbmActiveUser.exportAsExcelFile(this.emeaIbmReport, 'EMEAIBMActiveUserReport');
    }
    else{
      this.emeaIbmReport = [];
      this._emeaIbmActiveUser.exportAsExcelFile(this.emeaIbmReport, 'EMEAIBMActiveUserReport');
    }
    
  }

  ngOnDestroy(): void {
    this.modalService.dismissAll();
  }

}
