import { Component, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { formatDate } from '@angular/common';
import * as moment from 'moment';
import { ModalDismissReasons, NgbModal, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2';
import { AbstractControl, UntypedFormBuilder, FormControl, UntypedFormGroup, Validators } from '@angular/forms';

import { environment } from 'src/environments/environment';
import { BulkReportService } from 'src/app/_services/bulk-report.service';
import { Common } from 'src/app/core/constants/messages';
import { SortEvent } from 'primeng/api';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-bulk-report',
  templateUrl: './bulk-report.component.html',
  styleUrls: ['./bulk-report.component.scss']
})
export class BulkReportComponent implements OnInit {
  commonMessages: any = Common;
  getdate: any = (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en'));
  getstartdate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  getenddate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  showCustomRangeLabel: any;
  displayModal!: boolean;
  bulkreporturl!: string;
  region!: string | null;
  reportType!: string;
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
  bulkReportData: any;
  occupiedSpace:string = '';
  spacePercent: number = 0;
  totalSpace: string = '';
  data:any;
  today: any = new Date();
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }
  closeResult = '';
  
  filters: any;
  public filterForm:UntypedFormGroup;
  constructor(private modalService: NgbModal,
    public modalConfig: NgbModalConfig,
    private _bulkService: BulkReportService,
    private formBuilder: UntypedFormBuilder,
    private translateService: TranslateService) {
    modalConfig.backdrop = false;
    this.filterForm = this.formBuilder.group({
      calendar: '',
      caseStatus: '',
      so: '',
      msn: '',
      ticketNo: '',
      region: '',
      country: '',
      partner: '',
      lob: '',
      caseType: '',
      serviceCompletion: ''
    });
  }

  ngOnInit(): void {
    this.bulkreporturl = environment.apiUrl;
    this.region = sessionStorage.getItem('region');
    this.reportType = 'Resolve';
    this.getBulkReport();
    this.getBulkFilters();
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
  applyfilter($event: any, status: string, contains: string) {
    this.dt1.filter(($event.target as HTMLInputElement).value.trim(), status, 'contains')
  }
  onChange(date: any) {
    try {
      this.getstartdate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
      this.getenddate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');
    } catch (e) {

    }
  }

  /**Generate Report functionality */
  async generateReport(){
    const formValue = this.filterForm.value;
    this.isLoading = true;
    var region = sessionStorage.getItem('region');
    var role = sessionStorage.getItem('role');
    var username = sessionStorage.getItem('userName')
    var flowType = sessionStorage.getItem('flowTypeGlobal')
    this.modalService.dismissAll();
    let apiReq ={
      "caseStatus": formValue.caseStatus ? formValue.caseStatus : 'NA',
      "fromDate": this.getstartdate,
      // "region": region,
      "region": formValue.region ? formValue.region : region,
      "role": role, 
      "toDate": this.getenddate,
      "userName": username,
      "flowType": flowType,
      "timeZone":sessionStorage.getItem('timezone'),
      "country": formValue.country ? formValue.country : 'NA',
      "lob": formValue.lob ? formValue.lob : 'NA',
      "serialNumber": formValue.msn ? formValue.msn : 'NA',
      "soNumber": formValue.so ? formValue.so : 'NA',
      "caseType": formValue.caseType ? formValue.caseType : 'NA',
      "serviceCompletion": formValue.serviceCompletion ? formValue.serviceCompletion : 'NA',
      "ticketNo": formValue.ticketNo ? formValue.ticketNo : 'NA',
      "partnerName": formValue.partner ? formValue.partner : 'NA'
  }
  
    let apiRes = await this._bulkService.generateReport(apiReq);
    if(apiRes.fileStatus == true){
      this.isLoading = false;
      let generateReportData = apiRes.crFileName;
        Swal.fire({
          title: this.translateService.instant('Are you Sure?'),
          text: apiRes.msg,
          icon: 'success',
          confirmButtonText: this.translateService.instant('Download'),
          confirmButtonColor: '#1D9BF0',
          showCancelButton: true
        }).then(async (willDownload) => {
          if (willDownload.value) {
            let apiReq = {
              "region":sessionStorage.getItem('region'),
              "reportType":"Resolve",
              "fName":apiRes.crFileName
            }
          // var downloadurl = this.CommonService.apiUrl + '/ResolveAp/reportDownloadFile?fName=' + this.crFileName + '&fRegion=' + folderregion;
            var downloadLink = this.bulkreporturl +'/ResolveAp/downloadFile?region='+apiReq.region+'&reportType='+apiReq.reportType+'&fName='+apiReq.fName;
            window.open(downloadLink);
            this.getBulkReport();

          } else {            
            this.isLoading = false;
            this.getBulkReport();
          }

        });
    } else if (apiRes.status == false) {
      this.isLoading = false;
      Swal.fire({
        text: apiRes.message,
        icon: 'error',
        confirmButtonColor: '#1D9BF0',
      })
    } else {
      this.isLoading = false;
      this.getBulkReport();
      let spaceBar = this.data.occupiedSpace.split(" ")
      if ((spaceBar[0] >= 900 && spaceBar[1] == "MB") || (spaceBar[0] == 1 && spaceBar[1] == "GB")) {
        Swal.fire({
          title: this.translateService.instant('Not Enough Storage'),
          text: this.translateService.instant('This report cannot be downloaded because your storage capacity is full. To download the report, free up storage space by deleting few reports and try again.'),
          icon: 'error',
          confirmButtonColor: '#1D9BF0',
        })
      }
      else {
        Swal.fire({
          title: this.translateService.instant('Not Enough Storage or Something Went Wrong'),
          text: this.translateService.instant('This report cannot be downloaded because your storage capacity is full or some system error. To download the report, free up storage space by deleting few reports and try again.'),
          icon: 'error',
          confirmButtonColor: '#1D9BF0',

        })
      }

    }
  }

  /**Get the Bulk Report Data and display it in Table **/
  async getBulkReport() {
    this.isLoading = true;
    let apiReq = {
      region: sessionStorage.getItem('region'),
      reportType: "Resolve" //sessionStorage.getItem('region');
    }
    let apiRes = await this._bulkService.getBulkReport(apiReq);
    this.isLoading = false;
    this.bulkReportData = apiRes.fileList;
    this.bulkReportData.sort((a:any, b:any) => (a.fDetails.toLowerCase() > b.fDetails.toLowerCase()) ? -1 : 1)
    this.data=apiRes.remaingSpace
    this.occupiedSpace = apiRes.remaingSpace.occupiedSpace;
    this.spacePercent = apiRes.remaingSpace.spacePercent;
    this.totalSpace = apiRes.remaingSpace.totalSpace;

  }

  /**Delete the file */
  async deleteFile(data: any) {
    Swal.fire({
      title: this.translateService.instant('Are you Sure?'),
      text: this.translateService.instant('Are you sure that you want to Delete this record?'),
      icon: 'warning',
      confirmButtonColor: '#1D9BF0',
      cancelButtonColor: '#DD6B55',
      showCancelButton: true,
      confirmButtonText: this.translateService.instant("Yes"),
      cancelButtonText: this.translateService.instant("No")
    })
    .then(async(willDelete)=>{
      if (willDelete.value) {
        this.isLoading = true;
        let apiReq = {
          fileName: data.fName,
          region: sessionStorage.getItem('region'),
          reportType:'Resolve'
        }
        let apiRes = await this._bulkService.deleteFile(apiReq);
        if(apiRes == true){
          this.isLoading = true;
          Swal.fire({
            text: this.translateService.instant('Deleted Successfully'),
            icon: 'success',
            confirmButtonColor: '#1D9BF0',
          })
          this.getBulkReport();
          this.isLoading = false;
        }else{
          Swal.fire({
            text: this.translateService.instant('Something Went Wrong'),
            icon: 'error',
            confirmButtonColor: '#1D9BF0',
          })
        }
        this.isLoading = false;
      }else{
        this.isLoading = false;
      }
    })
  }

  /**Download the File */
  async downloadFile(data: any){
    let apiReq = {
      fileName: data.fName,
      region: data.fSize,
      reportType:data.fDetails
    }
    let apiRes = await this._bulkService.downloadFile(apiReq);
  }

  cascadedFilterChange(filterName: string, selectedValue: any) {
    if (filterName === 'region') {
      this.filterForm.patchValue({
        country: '',
        partner: ''
      });
    } else if (filterName === 'country') {
      this.filterForm.patchValue({
        partner: ''
      });
    }
  }

  getBulkFilters() {
    let body = {
      filterType: 'All',
      role: sessionStorage.getItem('role') ?? 'NA',
      userName: sessionStorage.getItem('userName') ?? 'NA',
      region: sessionStorage.getItem('region') ?? 'NA'
    };
    this._bulkService.getBulkFilters(body).subscribe((res: any) => {
      this.filters = res && res['output'] ? res['output'] : [];
      this.filterForm.get('msn')!.valueChanges.subscribe(value => this.setDate(value.trim()));
      this.filterForm.get('so')!.valueChanges.subscribe(value => this.setDate(value.trim()));      
    })
  }

  setDate(value: any) {
    let soNum = this.filterForm.get('so')!.value.trim();
    let msnNum = this.filterForm.get('msn')!.value.trim();
    this.getdate = ((soNum != "") || (msnNum != "")) ? "" : (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en'));
    this.getstartdate = ((soNum != "") || (msnNum != "")) ? "" : formatDate(new Date(), 'yyyy-MM-dd', 'en');
    this.getenddate = ((soNum != "") || (msnNum != "")) ? "" : formatDate(new Date(), 'yyyy-MM-dd', 'en');
  }

  clear(value:boolean) {
    this.filterForm.patchValue({
      caseStatus: '',
      so: '',
      msn: '',
      ticketNo: '',
      region: '',
      country: '',
      partner: '',
      lob: '',
      caseType: '',
      serviceCompletion: ''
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
      this.generateReport();
    }
  }

  customSort(event: SortEvent | any) {
    event.data.sort((data1: any, data2:any) => {
      if (event.field === 'fDetails') {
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

        return (event.order * result);
      } else {
        let value1 = data1[event.field];
        let value2 = data2[event.field];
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

        return (event.order * result);
      }
    });
  }

  ngOnDestroy(): void {
    this.modalService.dismissAll();
  }

}