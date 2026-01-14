import { Component, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { formatDate } from '@angular/common';
import * as moment from 'moment';
import { ModalDismissReasons, NgbModal, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2';
import { AbstractControl, UntypedFormBuilder, FormControl, UntypedFormGroup } from '@angular/forms';

import { environment } from 'src/environments/environment';
import { PreUsageReportService } from 'src/app/_services/pre-usage-report.service';
import { Common } from 'src/app/core/constants/messages';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-post-pre-usage-report',
  templateUrl: './post-pre-usage-report.component.html',
  styleUrls: ['./post-pre-usage-report.component.scss']
})
export class PostPreUsageReportComponent implements OnInit {
  commonMessages: any = Common;
  getdate: any = (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en'));
  getstartdate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  getenddate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  showCustomRangeLabel: any;
  @ViewChild('dt1') dt1!: Table;
  displayModal!: boolean;
  ranges: any = {
    'Today': [moment(), moment()],
    'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
    'Last 7 Days': [moment().subtract(6, 'days'), moment()],
    'Last 30 Days': [moment().subtract(29, 'days'), moment()],
    'This Month': [moment().startOf('month'), moment().endOf('month')],
    'Last Month': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')]
  }
  postPreUsageReportData: any;
  reportType!: string;
  region!: string | null;
  isLoading:boolean = false;
  reporturl!: string;
  endPoint = environment.apiUrl;
  today: any = new Date();
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }
   closeResult = '';
   public filterForm:UntypedFormGroup;
  constructor(private modalService: NgbModal,
              public modalConfig: NgbModalConfig,
              private _postPreUsageReport: PreUsageReportService,
              private formBuilder: UntypedFormBuilder,
              private translateService: TranslateService) { 
               modalConfig.backdrop=false;
               this.filterForm = this.formBuilder.group({
                calendar: '',
                caseStatus:''
              });
  }
  
  
  ngOnInit(): void {
    this.reporturl = environment.apiUrl;
    this.region = sessionStorage.getItem('region');
    this.reportType = 'PrePostUsage';
    this.getpostpreUsageReport();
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

  /**Get the post pre usage Report Data and display it in Table **/
  async getpostpreUsageReport() {
    this.isLoading = true;
    let apiReq = {
      region: sessionStorage.getItem('region'),
      reportType: "PrePostUsage" //sessionStorage.getItem('region');
    }

    let apiRes = await this._postPreUsageReport.getpostpreUsageReport(apiReq);
    this.isLoading = false;
    this.postPreUsageReportData = apiRes.fileList;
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
            reportType:'PrePostUsage'
          }
          let apiRes = await this._postPreUsageReport.deleteFile(apiReq);
          if(apiRes == true){
            this.isLoading = true;
            Swal.fire({
              text: this.translateService.instant('Deleted Successfully'),
              icon: 'success',
              confirmButtonColor: '#1D9BF0',
            })
            this.getpostpreUsageReport();
            this.isLoading = false;
          }
          else{
            Swal.fire({
              text: this.translateService.instant('Something Went Wrong'),
              icon: 'error',
              confirmButtonColor: '#1D9BF0',
            })
          }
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
      let apiRes = await this._postPreUsageReport.downloadFile(apiReq);
    }

  /**Generate Report functionality */
  async generateReport(formValue:any){
    this.isLoading = true;
    this.modalService.dismissAll();
    let apiReq = {
      "folderRegion": sessionStorage.getItem('region'),
      "region": sessionStorage.getItem('region'),
      "requestFromDate": this.getstartdate,
      "requestToDate": this.getenddate
    }
    let apiRes = await this._postPreUsageReport.generateReport(apiReq);
    if(apiRes.fileStatus == true){
      let generateReportData = apiRes.crFileName;
        Swal.fire({
          title: this.translateService.instant('Are you Sure?'),
          text: apiRes.msg,
          icon: 'success',
          confirmButtonText: this.translateService.instant('Download'),
          confirmButtonColor: '#1D9BF0',
          showCancelButton: true
        }).then(async (willDownload) => {
          this.isLoading = true;
          if (willDownload.value) {
            let apiReq = {
              "region":sessionStorage.getItem('region'),
              "reportType":"PrePostUsage",
              "fName":apiRes.crFileName
            }
          // var downloadurl = this.CommonService.apiUrl + '/ResolveAp/reportDownloadFile?fName=' + this.crFileName + '&fRegion=' + folderregion;
            var downloadLink = this.endPoint +'/ResolveAp/downloadFile?region='+apiReq.region+'&reportType='+apiReq.reportType+'&fName='+apiReq.fName;
            this.getpostpreUsageReport();
            window.open(downloadLink);
            this.isLoading = false;
            
          } else {
            this.getpostpreUsageReport();
            this.isLoading = false;
          }

        });
    }else{
      this.isLoading = false;
      Swal.fire({
        text: this.translateService.instant('Something Went Wrong'),
        icon: 'error',
        confirmButtonColor: '#1D9BF0',
      })
      
    }
    
  }

  ngOnDestroy(): void {
    this.modalService.dismissAll();
  }
  
  }