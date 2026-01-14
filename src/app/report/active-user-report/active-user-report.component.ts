import { Component, OnInit, ViewChild } from '@angular/core';
import { formatDate } from '@angular/common';
import { NgbModal,ModalDismissReasons, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import { AbstractControl, UntypedFormBuilder, FormControl, UntypedFormGroup } from '@angular/forms';
import * as moment from 'moment';
import { Table } from 'primeng/table';
import { ActiveUserReportService } from 'src/app/_services/active-user-report.service';
import { Common } from 'src/app/core/constants/messages';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-active-user-report',
  templateUrl: './active-user-report.component.html',
  styleUrls: ['./active-user-report.component.scss']
})
export class ActiveUserReportComponent implements OnInit {
  userName: any = sessionStorage.getItem('userName');
  role: string | null = sessionStorage.getItem('role');
  commonMessages: any = Common;
  isLoading:boolean = false;
  displayModal!: boolean;
  @ViewChild('dt1') dt1!: Table;
  closeResult: string = '';
  getdate: any = (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en'));
  getstartdate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  getenddate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  activeUserReportData: any;
  activeUserReport: any[] = [];
  selectedRegion: any;
  enableCountry: boolean = false;
  regionsArray!: any[];
  public filterForm:UntypedFormGroup;

  constructor(private modalService: NgbModal,
    public modalConfig: NgbModalConfig,
    private _activeUserService:ActiveUserReportService,
    private formBuilder: UntypedFormBuilder,
    private translateService: TranslateService) { 
    modalConfig.backdrop=false;
    this.filterForm = this.formBuilder.group({
      region: '',
      status:''
    });
  }

  ngOnInit(): void {
    this.getActiveUserReport();
    this.loadregion();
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

  showModalDialog(content:any){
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

  applyFilterGlobal($event:any, stringVal:string) {
    this.dt1.filterGlobal(($event.target as HTMLInputElement).value.trim(), 'contains');
  }
  applyfilter($event: any, status: string, contains: string){
    this.dt1.filter(($event.target as HTMLInputElement).value.trim(), status, 'contains')
  }

  changeRegion(e: any){
    const selectedVal=e.value;
    this.selectedRegion = e.value;
  }
  async loadregion(){
    this.regionsArray = [];
    // let apiReq = {
    //   userName:sessionStorage.getItem('userName')
    // }
    // let apiRes = await this._activeUserService.getRegion(apiReq);
    this.regionsArray = JSON.parse(sessionStorage.getItem('regionList')!);
  }

  onChange(date: any) {
    try {
      this.getstartdate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
      this.getenddate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');
    } catch (e) {
  
    }
  }

  /**Get the Active User Report Data and display it in Table**/
  async getActiveUserReport(){
    this.isLoading = true;
    let apiReq = {
      "region":sessionStorage.getItem('region'),
      "status": "",
      "userName": this.userName,
      'role': this.role
    }
    let apiRes = await this._activeUserService.getActiveUserReport(apiReq);
    this.activeUserReportData =apiRes.output;
    this.isLoading = false;
  }

  async search(data:any){
    this.isLoading = true;
    this.modalService.dismissAll();
    let formValue = data.value;
    let apiReq = {
      "region":formValue.region,
      "status": formValue.status,
      "userName": sessionStorage.getItem('userName'),
      'role': this.role
      }
    let apiRes = await this._activeUserService.getActiveUserReport(apiReq);
    this.activeUserReportData =apiRes.output;
    this.isLoading = false;
  }

  /**Download Excel */
  async downloadExcel(){
    if(this.activeUserReportData != ""){
      for(let i in this.activeUserReportData){
        var activeUserRowData = this.activeUserReportData[i];
        let obj: any = {};
        obj[this.translateService.instant('Full Name')] = activeUserRowData.fullName;
        obj[this.translateService.instant('User Name')] = activeUserRowData.userName;
        obj[this.translateService.instant('Email')] = activeUserRowData.email;
        obj[this.translateService.instant('City')] = activeUserRowData.city;
        obj[this.translateService.instant('Region')] = activeUserRowData.region;
        obj[this.translateService.instant('Country')] = activeUserRowData.country;
        obj[this.translateService.instant('Status')] = activeUserRowData.status;

        this.activeUserReport.push(obj)
      }
      this._activeUserService.exportAsExcelFile(this.activeUserReport, 'ActiveUserReport');
    }
    else{
      this.activeUserReport = [];
      this._activeUserService.exportAsExcelFile(this.activeUserReport, 'ActiveUserReport');
    }
    
  }

  ngOnDestroy(): void {
    this.modalService.dismissAll();
  }

}
