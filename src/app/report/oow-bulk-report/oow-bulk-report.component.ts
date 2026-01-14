import { Component, OnInit, ViewChild, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { formatDate } from '@angular/common';
import { Table } from 'primeng/table';
import * as moment from 'moment';
import { ModalDismissReasons, NgbModal, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2';
import { AbstractControl, UntypedFormBuilder, FormControl, UntypedFormGroup } from '@angular/forms';

import { environment } from 'src/environments/environment';
import { OowReportService } from 'src/app/report/service';
import { PORTAL_SERVICE, REPORT_API_URL } from 'src/app/core/constants/apiUrl.constants';
import { Common } from 'src/app/core/constants/messages';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-oow-bulk-report',
  templateUrl: './oow-bulk-report.component.html',
  styleUrls: ['./oow-bulk-report.component.scss']
})
export class OowBulkReportComponent implements OnInit {
  commonMessages: any = Common;
  @ViewChild('dt1') dt1!: Table;
  filterForm:UntypedFormGroup;
  oowbulkreporturl: string = `${environment.apiUrl}/${PORTAL_SERVICE.RESOLVE_SERVICE}`;
  displayModal!: boolean;
  
  getdate: any = (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en'));
  getstartdate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  getenddate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  ranges: any = {
    'Today': [moment(), moment()],
    'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
    'Last 7 Days': [moment().subtract(6, 'days'), moment()],
    'Last 30 Days': [moment().subtract(29, 'days'), moment()],
    'This Month': [moment().startOf('month'), moment().endOf('month')],
    'Last Month': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')]
  }
  today: any = new Date();
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }
  region!: string | null;
  reportType!: string;
  isLoading:boolean = false;
  reportData: any[]= [];
  cols: any[] = [
      { field: 'fName', header: 'File Name' },
      { field: 'fSize', header: 'File Size' },
      { field: 'fDetails', header: 'Last Modified' }
  ];
  occupiedSpace:string = '';
  spacePercent: number = 0;
  totalSpace: string = '';
  closeResult = '';
  constructor(private oowReportService: OowReportService, private changeDetector: ChangeDetectorRef,
  	private modalService: NgbModal, public modalConfig: NgbModalConfig, private formBuilder: UntypedFormBuilder, private translateService: TranslateService) {
	modalConfig.backdrop = false;
    this.filterForm = this.formBuilder.group({
      calendar: '',
      caseStatus:'Open'
    });
  }

  ngOnInit(): void {
	this.getBulkReport();
  this.region = sessionStorage.getItem('region');
  this.reportType = 'Cisco';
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
  
  /**Get the Bulk Report Data and display it in Table **/
  getBulkReport() {
    this.isLoading = true;
    this.oowReportService.getOOWBulkReport().subscribe((res) => {
      this.reportData = res.fileList;
      this.occupiedSpace = res.remaingSpace.occupiedSpace;
      this.spacePercent = res.remaingSpace.spacePercent;
      this.totalSpace = res.remaingSpace.totalSpace;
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
  
  /** Download the File */
/*   downloadFile(data:any){
    let params:object = {
      fileName: data?.fName,
    }
    this.oowReportService.downloadOOWBulkReport(params).subscribe((res) => {
      this.isLoading = false;
      this.changeDetector.detectChanges();
    });
  } */
  
  /** DeleteFile the File */
  deleteFile(data:any){
	Swal.fire({
      title: this.translateService.instant('Are you Sure?'),
      text: this.translateService.instant('Are you sure that you want to Delete this record?'),
      icon: 'warning',
      confirmButtonColor: '#1D9BF0',
      cancelButtonColor: '#DD6B55',
      showCancelButton: true,
      confirmButtonText: this.translateService.instant("Yes"),
      cancelButtonText: this.translateService.instant("No")
    }).then(async(willDelete)=>{
      if (willDelete.value) {
        this.isLoading = true;
        let params:object = {
	      fileName: data.fName,
        region: sessionStorage.getItem('region'),
        reportType:'Cisco'
	    }
	    this.oowReportService.deleteOOWBulkFile(params).subscribe((res) => {
	      this.isLoading = false;
	      if(res) {
			  this.isLoading = true;
	          Swal.fire({
	            text: this.translateService.instant('Deleted Successfully'),
	            icon: 'success',
	            confirmButtonColor: '#1D9BF0',
	          })
	          this.getBulkReport();
	          this.isLoading = false;
		  } else{
	          Swal.fire({
	            text: this.translateService.instant('Something Went Wrong'),
	            icon: 'error',
	            confirmButtonColor: '#1D9BF0',
	          })
          }
          this.isLoading = false;
	      this.changeDetector.detectChanges();
	    });
	    
        this.isLoading = false;
      }else{
        this.isLoading = false;
      }
    })
  }
  
  /** Generate Report*/
  generateReport(formValue:any){
	this.isLoading = true;
    this.modalService.dismissAll();
    let data: object = {
      ciscoUserId:"",
      caseType:"CISCO",
      region: sessionStorage.getItem('region'),
      soNumber:"",
      ticketNo:"",
      ticketStatus:"",
      fromDate: this.getstartdate,
      toDate: this.getenddate,
      status: formValue.caseStatus
    }
    this.oowReportService.generateOOWBulkReport(data).subscribe((res) => {
      this.isLoading = false;
      if(res.fileStatus == true){
	  	this.isLoading = false;
	  	Swal.fire({
          title: this.translateService.instant('Are you Sure?'),
          text: res.msg,
          icon: 'success',
          confirmButtonText: this.translateService.instant('Download'),
          confirmButtonColor: '#1D9BF0',
          showCancelButton: true
        }).then(async (willDownload) => {
          if (willDownload.value) {
            let apiReq = {
              "region":sessionStorage.getItem('region'),
              "reportType":"Cisco",
              "fName":res.crFileName
            }
            var downloadLink = this.oowbulkreporturl +'/downloadFile?region='+apiReq.region+'&reportType='+apiReq.reportType+'&fName='+apiReq.fName;
            window.open(downloadLink);
            this.getBulkReport();
          } else this.isLoading = false;
	  	});
	  } else {
	      this.isLoading = false;
	      Swal.fire({
	        text: this.translateService.instant('Something Went Wrong'),
	        icon: 'error',
	        confirmButtonColor: '#1D9BF0',
	      })
	  }
    }, err => {
      Swal.fire({
        text: this.translateService.instant('Something Went Wrong'),
        icon: 'error',
        confirmButtonColor: '#1D9BF0',
      })
      this.isLoading = false;
    });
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
  
  applyfilter($event: any, status: string, contains: any){
    this.dt1.filter(($event.target as HTMLInputElement).value.trim(), status, 'contains')
  }
}
