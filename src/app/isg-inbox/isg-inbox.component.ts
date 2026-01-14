import { Component, ViewChild, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import { Table } from 'primeng/table';
import { formatDate } from '@angular/common';
import * as moment from 'moment';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { LayoutService } from '../layout/layout.service';
import { PrimeNGConfig } from 'primeng/api';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { Common } from 'src/app/core/constants/messages';
import { CommonService } from 'src/app/core';
import { SortEvent } from 'primeng/api';
import { TranslateService } from '@ngx-translate/core';
import { IsgInboxService } from './services/isg-inbox.service';

@Component({
  selector: 'app-isg-inbox',
  templateUrl: './isg-inbox.component.html',
  styleUrls: ['./isg-inbox.component.scss']
})
export class IsgInboxComponent {

  commonMessages: any = Common;
  userName: any = sessionStorage.getItem('userName');
  timezone: any = sessionStorage.getItem('timezone');
  role: string | null = sessionStorage.getItem('role');

  @ViewChild('dt1') dt1!: Table;
  getreportdate: any = (moment().subtract(6, 'days').format('DD-MMM-yyyy') + ' - ' + formatDate(new Date(), 'dd-MMM-yyyy', 'en'))
  getstartdate: any = moment().subtract(6, 'days').format('yyyy-MM-DD');
  getenddate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');

  showCustomRangeLabel: any;
  displayModal!: boolean;

  ranges: any = {
    'Today': [moment(), moment()],
    'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
    'Last 7 Days': [moment().subtract(6, 'days'), moment()],
    'Last 30 Days': [moment().subtract(29, 'days'), moment()],
    'This Month': [moment().startOf('month'), moment().endOf('month')],
    'Last Month': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')]
  }
  oneMonthAgo!: string;
  tabledata: any = []
  isLoading: boolean = false;
  getdefaultDate: any = (formatDate(moment().subtract(6, 'days').format('YYYY-MM-DD'), 'yyyy/MM/dd', 'en') + '-' + formatDate(new Date(), 'yyyy/MM/dd', 'en'));
  refreshsearch: any;
  today: any = new Date();
  visibleDialog = false;

  disabledDate: any = formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  closeResult = '';
  soId: any;
  attachments: any;
  remark: any;
  public inboxfilterForm: UntypedFormGroup;

  constructor(
    private modalService: NgbModal,
    private commonService: CommonService,
    private formBuilder: UntypedFormBuilder,
    private primengConfig: PrimeNGConfig,
    private router: Router,
    public modalConfig: NgbModalConfig,
    private isgInboxService: IsgInboxService,
    public layoutservice: LayoutService,
    private changeDetector: ChangeDetectorRef,
    private translateService: TranslateService) {
    modalConfig.backdrop = false;
    this.inboxfilterForm = this.formBuilder.group({
      calendar: '',
      soKey: '',
      awbNo: '',
      msn: '',
      vendorId: '',
      countryId: '',
      status: '',
      region: ''
    });
    this.isRowSelectable = this.isRowSelectable.bind(this);
  }

   getMinDate(): any {
      return formatDate(<any>moment().subtract(2, 'months'), 'yyyy-MM-dd', 'en');
    }

  selectedRows: any[] = [];

  ngOnInit(): void {
    this.inboxTable('unsearch');
    this.primengConfig.ripple = true;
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

  applyFilterGlobal($event: any, stringVal: string) {
    this.dt1.filterGlobal(($event.target as HTMLInputElement).value?.trim(), 'contains');
  }

  applyfilter($event: any, status: string, contains: string) {
    let value = status === 'actionedDateTime' && ($event.target as HTMLInputElement).value ? moment(new Date(($event.target as HTMLInputElement).value)).format('DD-MMM-YYYY') : ($event.target as HTMLInputElement).value?.trim()
    this.dt1.filter(value, status, contains) 
  }

  onChange(date: any) {
    try {
      this.getstartdate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
      this.getenddate = formatDate(date.endDate.subtract(0, 'day'), 'yyyy-MM-dd', 'en');
    } catch (e) {
    }
  }

  isRowSelectable(event: any) {
    let ticketStatus = event.data.ticketStatus !== 'Pending';
    return !ticketStatus;
  }

  async inboxTable(search: any) {
    this.isLoading = true;
    if (search === 'unsearch') {
      this.clear();
    }
    this.modalService.dismissAll();
    let dataset: any = {
      fromDate: this.getstartdate,
      timeZone: this.timezone,
      toDate: this.getenddate,
      role: this.role,
      userName: this.userName,
      soKey: this.inboxfilterForm.value.soKey,
      awbNo: this.inboxfilterForm.value.awbNo,
      msn: this.inboxfilterForm.value.msn,
      vendorId: this.inboxfilterForm.value.vendorId
    }
    this.isgInboxService.inboxList(dataset).subscribe((res: any) => {
      this.selectedRows = [];
      this.isLoading = false;
      if (res && res['output']) {
        this.tabledata = res['output'];
        this.dt1.reset();
        this.dt1.sortOrder = -1;
        this.dt1.sortField = 'timeZone';
        this.changeDetector.detectChanges();
      } else if (!res['status']) {
        this.tabledata = [];
      }
    }, error => {
      this.isLoading = false;
      this.tabledata = [];
    })
  }

  exportAsXLSX(): void {
    let reportData = [];
    let keys = [{key: 'awbNo', label: 'Return AWBill'}, {key: 'soKey', label: 'Lenovo Line ID'}, {key: 'msn', label: 'MTM Serial Number'}, {key: 'partNumber', label: 'Original Part'}, {key: 'commodityCode', label: 'Commodity Code'}, {key: 'countryId', label: 'Ship to Country'}, {key: 'vendorId', label: 'CRM Vendor ID'}, {key: 'actionedByFullName', label: 'Action By'}, {key: 'actionedDateTime', label: 'Date'}, {key: 'status', label: 'Sync with Consumption'}, {key: 'attachmentCount', label: 'Number of Attachments'}, {key: 'text', label: 'Remark'} ]
    for(let row of this.dt1.processedData) {
      let exportObj: any = {};
      for(let key of keys) {
        exportObj[this.translateService.instant(key.label)] = row[key.key];
      }
      reportData.push(exportObj);
    }

    this.commonService.exportAsExcelFile(reportData, 'ISG Report');
  }


  closeModal() {
    this.layoutservice.closeModal();
  }

  vewAttachments(soId: any, attachments: any, remark: any) {
    this.soId = soId;
    this.attachments = attachments ? attachments.split(',') : [];
    this.remark = remark;
    this.visibleDialog = true; 
  }

  onCloseAttachmentDialog(event:any) {
    this.visibleDialog = event;
  }

  clear() {
    this.inboxfilterForm.patchValue({
      soKey: '',
      awbNo: '',
      msn: '',
      countryId: '',
      vendorId: '',
      status: '',
      region: ''
    });
    if (this.inboxfilterForm.value.calendar.startDate) {
      this.inboxfilterForm.patchValue({
        calendar: ''
      })
    }
    this.getreportdate = (moment().subtract(6, 'days').format('DD-MMM-yyyy') + ' - ' + formatDate(new Date(), 'dd-MMM-yyyy', 'en'));
    this.getstartdate = moment().subtract(6, 'days').format('yyyy-MM-DD');
    this.getenddate = formatDate(new Date(), 'yyyy-MM-dd', 'en');
    this.inboxTable('search')
  }

  refresh() {
    this.inboxTable(this.refreshsearch);
  }

  customSort(event: SortEvent) {
    event.data?.sort((data1, data2) => {
      if (event.field === 'actionedDateTime') {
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

  get formControls() {
    return this.inboxfilterForm.controls;
  }

  ngOnDestroy(): void {
    this.modalService.dismissAll();
  }
}
