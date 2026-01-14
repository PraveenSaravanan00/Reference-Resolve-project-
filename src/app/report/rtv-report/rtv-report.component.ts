import { Component, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { formatDate } from '@angular/common';
import * as moment from 'moment';
import { ModalDismissReasons, NgbModal, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import { AbstractControl, UntypedFormBuilder, FormControl, UntypedFormGroup } from '@angular/forms';
import { RtvReportService } from 'src/app/_services/rtv-report.service';
import { Common } from 'src/app/core/constants/messages';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-rtv-report',
  templateUrl: './rtv-report.component.html',
  styleUrls: ['./rtv-report.component.scss']
})
export class RtvReportComponent implements OnInit {
  userName: string = sessionStorage.getItem('userName') || 'NA';
  role: string | null = sessionStorage.getItem('role') ?? 'NA';
  commonMessages: any = Common;
  getdate: any = (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en'));
  getstartdate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  getenddate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  showCustomRangeLabel: any;
  closeResult = '';
  isLoading:boolean = false;
  rtvReportData: any[] = [];
  rtvReport: any[] = [];
  public filterForm:UntypedFormGroup;
  @ViewChild('dt1') dt1!: Table;
  ranges: any = {
    'Today': [moment(), moment()],
    'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
    'Last 7 Days': [moment().subtract(6, 'days'), moment()],
    'Last 30 Days': [moment().subtract(29, 'days'), moment()],
    'This Month': [moment().startOf('month'), moment().endOf('month')],
    'Last Month': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')]
  }
  attachement: any;

  today: any = new Date();
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }

  constructor(private modalService: NgbModal,
    public modalConfig: NgbModalConfig,
    private _rtvService:RtvReportService,
    private formBuilder: UntypedFormBuilder,
    private translateService: TranslateService) {
    modalConfig.backdrop=false;
    this.filterForm = this.formBuilder.group({
      calendar: '',
      soId:'',
      awb:'',
      statusType:''
    });
   }
  
  ngOnInit(): void {
    this.getRTVReport();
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
    try {
      this.getstartdate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
      this.getenddate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');
    } catch (e) {
  
    }
  }

  async search(data:any){
    this.isLoading = true;
    this.modalService.dismissAll();
    let formValue = data.value;
    let apiReq = {
      fromDate: this.getstartdate,
      soKey: formValue.soId,
      status: formValue.statusType,
      toDate: this.getenddate,
      wayBillId: formValue.awb,
      userName: this.userName.trim(),
      role: this.role,
      timeZone: sessionStorage.getItem('timezone')
    }
    let apiRes = await this._rtvService.getRtvReport(apiReq);
    this.rtvReportData = apiRes && apiRes.output ? apiRes.output : [];
    this.isLoading = false;
  }

  /**Get the RTV Data and display it in Table**/
  async getRTVReport(){
    this.isLoading = true;
    let apiReq = {
      fromDate: this.getstartdate,
      soKey: "",
      status: "",
      toDate:  this.getenddate,
      wayBillI: "",
      userName: this.userName,
      role: this.role,
      timeZone : sessionStorage.getItem('timezone')
    }
    let apiRes = await this._rtvService.getRtvReport(apiReq);
    this.isLoading = false;
    this.rtvReportData = apiRes && apiRes.output ? apiRes.output : [];;
  }

  /**Download Excel */
  async downloadExcel(){
	this.rtvReport = [];
	for(let i in this.rtvReportData){
        var rtvRowData = this.rtvReportData[i];
        this.rtvReport.push({
          "WayBillNo": rtvRowData.wayBillNo,
          "SOID": rtvRowData.soKey,
          "PartNumber" : rtvRowData.partNumber,
          "TicketCreationDate" : rtvRowData.soCreationDate,
          "HandoverDate" : rtvRowData.actualHandoverDate,
          "UserName": rtvRowData.engineerFullName,
          "EmailId": rtvRowData.engineerEmailId,
          "Country" : rtvRowData.country,
          "RTVRecieptDate" : rtvRowData.rtvRecieptDate,
          "RTVConfirmation" : rtvRowData.caseStatus,
          "RTVSyncStatus" : rtvRowData.synchStatus,
        })
	}
	this._rtvService.exportAsExcelFile(this.rtvReport, 'RTVReport');
  }
  
  close() {
    this.modalService.dismissAll();
    
  }
  showBasicDialog(contentModal: any,attachmentLink: any) {
    this.modalService.open(contentModal, { size: 'xl' })
    this.attachement = attachmentLink.split(',');
  
  }

  ngOnDestroy(): void {
    this.modalService.dismissAll();
  }
}