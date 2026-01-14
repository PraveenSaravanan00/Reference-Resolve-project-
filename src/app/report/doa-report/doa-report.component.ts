import { Component, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { formatDate } from '@angular/common';
import { AbstractControl, UntypedFormBuilder, FormControl, UntypedFormGroup } from '@angular/forms';
import * as moment from 'moment';
import { ModalDismissReasons, NgbModal, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import { DoaReportService } from 'src/app/_services/doa-report.service';
import { Common } from 'src/app/core/constants/messages';
import { SortEvent } from 'primeng/api';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-doa-report',
  templateUrl: './doa-report.component.html',
  styleUrls: ['./doa-report.component.scss']
})
export class DoaReportComponent implements OnInit {
  commonMessages: any = Common;
  userName: string | null = sessionStorage.getItem('userName');
  role: string | null = sessionStorage.getItem('role') ?? 'NA';
  getdate: any = (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en'));
  getstartdate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  getenddate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  showCustomRangeLabel: any;
  displayModal!: boolean;
  isLoading:boolean = false;
  @ViewChild('dt1') dt1!: Table;
  doaReportData: any;
  doaReport: any[] = [];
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
  constructor(private modalService: NgbModal,
              public modalConfig: NgbModalConfig,
              private _doaService:DoaReportService,
              private formBuilder: UntypedFormBuilder,
              private translateService: TranslateService) {
              modalConfig.backdrop=false;
              this.filterForm = this.formBuilder.group({
                calendar: '',
                so:'',
                ticket:'',
              });
   }

  ngOnInit(): void {
    this.getDOAReport();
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

  /**Get the DOA Report Data and display it in Table**/
  async getDOAReport(){
    this.isLoading = true;
    let apiReq = {
      "fromDate": this.getstartdate,
      "soNumber": "NA",
      "ticketNumber": "NA",
      "toDate": this.getenddate,
      "role": this.role,
      "userName": this.userName
      }
    let apiRes = await this._doaService.getDOAReport(apiReq);
    this.doaReportData =apiRes.output;
    this.isLoading = false;
  }

  async search(data:any){
    this.isLoading = true;
    this.modalService.dismissAll();
    let formValue = data.value;
    let apiReq = {
      "fromDate": this.getstartdate,
      "soNumber": formValue.so,
      "ticketNumber": formValue.ticket,
      "toDate": this.getenddate,
      "role": this.role,
      "userName": this.userName
    }
    let apiRes = await this._doaService.getDOAReport(apiReq);
    this.doaReportData =apiRes.output;
    this.isLoading = false;
  }

    /**Download Excel */
    async downloadExcel(){
      if(this.doaReportData != ""){
        for(let i in this.doaReportData){
          var doaRowData = this.doaReportData[i];
          let obj: any = {};
          obj[this.translateService.instant('SO Number')] = doaRowData.soNumber,
          obj[this.translateService.instant('Ticket Number')] = doaRowData.ticketNumber,
          obj[this.translateService.instant('Machine Serial Number')] = doaRowData.machineSerialNumber,
          obj[this.translateService.instant('Case Type')] = doaRowData.caseType,
          obj[this.translateService.instant('Technician Desc')] = doaRowData.technicianDesc,
          obj[this.translateService.instant('PP ID')] = doaRowData.ppId,
          obj[this.translateService.instant('Ticket Creation Date')] = doaRowData.ticketCreationDate,
          obj[this.translateService.instant('Requested By')] = doaRowData.requestedBy,
          obj[this.translateService.instant('Vendor Name')] = doaRowData.vendorName,
          obj[this.translateService.instant('Vendor ID')] = doaRowData.vendorId,
          obj[this.translateService.instant('Region')] = doaRowData.region,
          obj[this.translateService.instant('Country')] = doaRowData.country,
          obj[this.translateService.instant('Main Category')] = doaRowData.mainCategory,
          obj[this.translateService.instant('Sub Category')] = doaRowData.subCategory,
          obj[this.translateService.instant('DOA PartSerial Number')] = doaRowData.doaPartSerialNumber,
          obj[this.translateService.instant('Commodity Type')] = doaRowData.commodityType,
          obj[this.translateService.instant('Tech ID')] = doaRowData.techId,
          obj[this.translateService.instant('Tech Name')] = doaRowData.techName,
          obj[this.translateService.instant('DOA Failure Type')] = doaRowData.doaFailureType,
          obj[this.translateService.instant('MB DOA Validation')] = doaRowData.mbDoaValidation,
          obj[this.translateService.instant('Final DOA')] = doaRowData.finalDOA,
          obj[this.translateService.instant('Exclude From KPI?')] = doaRowData.excludeFromKpi,

          this.doaReport.push(obj)
        }
        this._doaService.exportAsExcelFile(this.doaReport, 'DOAReport');
      }
      else{
        this.doaReport = [];
        this._doaService.exportAsExcelFile(this.doaReport, 'DOAReport');
      }
      
    }

    customSort(event: SortEvent) {   
      event.data?.sort((data1, data2) => {
        if (event.field === 'ticketCreationDate') {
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