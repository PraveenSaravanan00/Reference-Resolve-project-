import { Component, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { formatDate } from '@angular/common';
import * as moment from 'moment';
import { ModalDismissReasons, NgbModal, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';

import { AbstractControl, UntypedFormBuilder, FormControl, UntypedFormGroup } from '@angular/forms';
import { ReturnpartstatusService } from 'src/app/_services/returnpartstatus.service';
import { Common } from 'src/app/core/constants/messages';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-returnpartstatus',
  templateUrl: './returnpartstatus.component.html',
  styleUrls: ['./returnpartstatus.component.scss']
})
export class ReturnpartstatusComponent implements OnInit {
  commonMessages: any = Common;
  getdate: any = (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en'));
  getstartdate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  getenddate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  showCustomRangeLabel: any;
  displayModal!: boolean;
  @ViewChild('dt1') dt1!: Table;
  ranges: any = {
    'Today': [moment(), moment()],
    'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
    'Last 7 Days': [moment().subtract(6, 'days'), moment()],
    'Last 30 Days': [moment().subtract(29, 'days'), moment()],
    'This Month': [moment().startOf('month'), moment().endOf('month')],
    'Last Month': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')]
  }
  rpsReport: any []= [];
  today: any = new Date();
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }
  closeResult = '';
  rpsData:any;
  isLoading:boolean = false;
  public filterForm:UntypedFormGroup;
  constructor(private modalService: NgbModal,
    public modalConfig: NgbModalConfig,
    private _rpsService: ReturnpartstatusService,
    private formBuilder: UntypedFormBuilder,
    private translateService: TranslateService) {
      this.filterForm = this.formBuilder.group({
        calendar: '',
        soId:'',
        returnStatus:''
      });
    modalConfig.backdrop=false;
   }

  ngOnInit(): void {
    this.getrpsReport();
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

  /**Get the Bulk Report Data and display it in Table **/
  async getrpsReport() {
    this.isLoading = true;
    let apiReq = {
      "caseStatus": "",
      "fromDate": this.getstartdate,
      "soNumber": "",
      "toDate": this.getenddate
    }
    let apiRes = await this._rpsService.getrpsReport(apiReq);
    this.isLoading = false;
    this.rpsData = apiRes.output;
  }

  /**Seach the data based on filter**/
  async search(data:any){
    this.isLoading = true;
    this.modalService.dismissAll();
    let formValue = data.value;
    let apiReq = {
      "caseStatus": formValue.returnStatus,
      "fromDate": this.getstartdate,
      "soNumber": formValue.soId,
      "toDate": this.getenddate
    }
    let apiRes = await this._rpsService.getrpsReport(apiReq);
    this.rpsData =apiRes.output;
    this.isLoading = false;
  }

    /**Download Excel */
    async downloadExcel(){
      if(this.rpsData != ""){
        for(let i in this.rpsData){
          var rpsRowData = this.rpsData[i];
          this.rpsReport.push({
            CRMSoNo: rpsRowData.crmSoNumber,
            lenovoLineID: rpsRowData.lenovoId,
            ReturnStatus : rpsRowData.return_status,
            ActualDeliveredDate : rpsRowData.actualDeliveryDate,
            AgingInDays: rpsRowData.actualAgeIndays,
            DaysRemainingtoReturn: rpsRowData.dateRemainingToReturn,
            MTM : rpsRowData.mtm,
            MTMSerialNumber : rpsRowData.mtmSerialNumber,
            OrderReference : rpsRowData.orderReference,
            ServiceRequestCountry : rpsRowData.serviceRequstedCountry,
            CRMCustomerID:rpsRowData.crmCustomerId,
            CRMVendorID : rpsRowData.crmvendorId,
            CommodityCode : rpsRowData.commodityCode,
            ShippedPart : rpsRowData.shippedPart,
            ShippedPartDes : rpsRowData.shippedPartDesc,
            HDDRetentionFlag:rpsRowData.hddRetentionFlag,
          })
        }
        this._rpsService.exportAsExcelFile(this.rpsReport, 'Return Part Status Report');
      }
      else{
        this.rpsReport = [];
        this._rpsService.exportAsExcelFile(this.rpsReport, 'Return Part Status Report');
      }
      
    }

  ngOnDestroy(): void {
    this.modalService.dismissAll();
  }
}