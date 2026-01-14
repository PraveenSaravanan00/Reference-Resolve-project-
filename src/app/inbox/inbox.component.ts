import { Component, OnInit, ViewChild, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import { Table } from 'primeng/table';
import { formatDate } from '@angular/common';
import * as moment from 'moment';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { LayoutService } from '../layout/layout.service';
import { PrimeNGConfig } from 'primeng/api';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Common } from 'src/app/core/constants/messages';
import { InboxService } from './service/inbox.service';
import { ToasterService } from 'src/app/core';
import { SortEvent } from 'primeng/api';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-inbox',
  templateUrl: './inbox.component.html',
  styleUrls: ['./inbox.component.scss'],
})
export class InboxComponent implements OnInit, OnDestroy {
  commonMessages: any = Common;
  userName: any = sessionStorage.getItem('userName');
  timezone: any = sessionStorage.getItem('timezone');
  role: string | null = sessionStorage.getItem('role');
  flowType: string | null = sessionStorage.getItem('flowType');
  region: string | null = sessionStorage.getItem('region');
  country: string | null = sessionStorage.getItem('country');
  city: string | null = sessionStorage.getItem('city');
  flowTypeGlobal: string | null = sessionStorage.getItem('flowTypeGlobal');
  isInboxDetails : boolean = false;

  @ViewChild('dt1') dt1!: Table;
  getreportdate: any = (moment().subtract(2, 'months').format('DD-MMM-yyyy') + ' - ' + formatDate(new Date(), 'dd-MMM-yyyy', 'en'))
  getstartdate: any = moment().subtract(2, 'months').format('yyyy-MM-DD');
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
  tabledata: any = [];
  inboxdata = [];
  sodata: any = [];
  inboxlength: any;
  tabledataarray = [];
  regionList: any;
  countryList: any;
  regionlabel: boolean = true;
  countrylabel: boolean = true;
  spinner: boolean = false;
  url: any;
  searchbucket: any;
  isvalidNumber: boolean = false;
  isLoading: boolean = false;
  getdefaultDate: any = (formatDate(moment().subtract(2, 'months').format('YYYY-MM-DD'), 'yyyy/MM/dd', 'en') + '-' + formatDate(new Date(), 'yyyy/MM/dd', 'en'));
  refreshsearch: any;
  refreshbutton: any;
  toastrcon: boolean = false;
  selectedBox: string = '';
  tableLength: any;
  invalid: boolean = false;
  detailButton: any;
  cisco: boolean = false;
  today: any = new Date();

  disabledDate: any = formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  closeResult = '';
  public inboxfilterForm: UntypedFormGroup;

  constructor(
    private modalService: NgbModal,
    private formBuilder: UntypedFormBuilder,
    private primengConfig: PrimeNGConfig,
    private router: Router,
    public modalConfig: NgbModalConfig,
    private inboxService: InboxService,
    public layoutservice: LayoutService,
    private changeDetector: ChangeDetectorRef,
    private toasterService: ToasterService,
    private translateService: TranslateService) {
    modalConfig.backdrop = false;
    this.inboxfilterForm = this.formBuilder.group({
      calendar: '',
      barcode: ["",[Validators.min(5),Validators.max(10000), Validators.pattern("^[0-9]*$")]],
      ticket: '',
      getregion: '',
      getcountry: '',
      ticketstatus: '',
      lob: '',
      servicetype: '',
      sono: ''
    });
    this.isRowSelectable = this.isRowSelectable.bind(this);
  }

  selectedRows: any[] = [];

  ngOnInit(): void {
    let activetab = sessionStorage.getItem('activeTab')
    this.inboxTable(activetab, 'unsearch');
    this.Loadregion();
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
    this.dt1.filterGlobal(($event.target as HTMLInputElement).value.trim(), 'contains');
  }

  applyfilter($event: any, status: string, contains: string) {
    this.dt1.filter(($event.target as HTMLInputElement).value.trim(), status, contains)
  }

  onChange(date: any) {
    try {
      this.getstartdate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
      this.getenddate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');
    } catch (e) {
    }
  }

  isRowSelectable(event: any) {
    let ticketStatus = event.data.ticketStatus !== 'Pending';
    return !ticketStatus;
  }

  async inboxTable(buttonName: any, search: any) {
    sessionStorage.setItem('activeTab', buttonName)
    this.refreshbutton = buttonName;
    this.detailButton = buttonName;
    this.refreshsearch = search;
    this.isLoading = true;
    this.selectedBox = buttonName;

    if (search === 'unsearch') {
      this.clear(false);
    }
    this.modalService.dismissAll();
    this.searchbucket = buttonName;

    let dataset: any = {
      city: this.city,
      country: this.inboxfilterForm.value.getcountry,
      fromDate: this.getstartdate,
      region: this.inboxfilterForm.value.getregion,
      supportType: this.inboxfilterForm.value.servicetype ? this.inboxfilterForm.value.servicetype : '',
      timeZone: this.timezone,
      toDate: this.getenddate,
      userName: this.userName
    }
    let type: boolean = true;
    if (buttonName === 'getcases') {
      type = false;
      dataset = {
        ...dataset,
        requestType: "NormalCases",
        ticketsList: []
      }
    } else if (buttonName === 'assignCases') {
      type = false;
      let ticketsList = this.selectedRows.map((el) => (el.ticketNumber));
      dataset = {
        ...dataset,
        requestType: "BulkCases",
        ticketsList: ticketsList
      }
    } else {
      dataset = {
        ...dataset,
        bucketType: buttonName,
        caseCount: this.inboxfilterForm.value.barcode ? this.inboxfilterForm.value.barcode : 1000,
        caseStatus: this.inboxfilterForm.value.ticketstatus ? this.inboxfilterForm.value.ticketstatus : '',
        flowType: this.flowTypeGlobal,
        lob: this.inboxfilterForm.value.lob ? this.inboxfilterForm.value.lob : '',
        role: this.role,
        soNumber: this.inboxfilterForm.value.sono.trim(),
        ticketNumber: this.inboxfilterForm.value.ticket.trim()
      }
    }
    this.inboxService.inboxCases(dataset, type).subscribe((res: any) => {
      this.selectedRows = [];
      this.isLoading = false;
      if (res && res['output']) {
        this.tabledata = res['output'].ticketDetails;
        this.dt1.reset();
        this.dt1.sortOrder = -1;
        this.dt1.sortField = 'timeZone';
        this.changeDetector.detectChanges();
      } else if (!res['status']) {
        this.tabledata = [];
      }
      if (buttonName === 'getcases' || buttonName === 'assignCases') {
        if (res['status']) {
          this.toasterService.showToast(res['message'], 'success');
        } else {
          this.toasterService.showToast(res['message'], 'error');
        }
        this.inboxTable('myCases', search);
      }
    })
  }

  exportAsXLSX(): void {
    this.inboxService.exportAsExcelFile(this.tabledata, 'Inbox');
  }

  Loadregion() {
    this.regionList = [];
    this.regionList = JSON.parse(sessionStorage.getItem('regionList')!);
    // this.inboxService.userRegion(this.userName).subscribe((res: any) => {
    //   this.regionList = res['output'];
    //   console.log(this.regionList);
    // })
  }

  countryBind(event: any) {
    this.countryList = [];
    this.inboxService.getCountry(event.target.value).subscribe((res: any) => {
      this.countryList = res['output'].countries;
    })
  }

  closeModal() {
    this.layoutservice.closeModal();
  }

  mobile(event: any) {
    if (event.target.value < 5) {
      this.isvalidNumber = false;
      this.invalid = true;
    } else if (event.target.value > 10000) {
      this.invalid = false;
      this.isvalidNumber = true;
    }
    else {
      this.isvalidNumber = false;
      this.invalid = false;
    }
  }

  detailspage(Sonumber: any, flowType: any, ticketNumber: string) {
    // this.inboxService.setCaseDataInfo({
    //   SoNumber: Sonumber,
    //   flowType: flowType,
    //   ticketNumber: ticketNumber,
    // });    
    sessionStorage.setItem('SoNo', Sonumber);
    sessionStorage.setItem('flowType', flowType);
    sessionStorage.setItem('ticketNumber', ticketNumber);
    this.isInboxDetails = true;
  }

  clear(callAPI?: boolean) {
    this.inboxfilterForm.patchValue({
      barcode: '',
      ticket: '',
      getregion: '',
      getcountry: '',
      ticketstatus: '',
      lob: '',
      servicetype: '',
      sono: ''
    });
    if (this.inboxfilterForm.value.calendar.startDate) {
      this.inboxfilterForm.patchValue({
        calendar: ''
      })
    }
    this.getreportdate = (moment().subtract(2, 'months').format('DD-MMM-yyyy') + ' - ' + formatDate(new Date(), 'dd-MMM-yyyy', 'en'));
    this.getstartdate = moment().subtract(2, 'months').format('yyyy-MM-DD');
    this.getenddate = formatDate(new Date(), 'yyyy-MM-dd', 'en');
    if(callAPI) {
      this.inboxTable(this.selectedBox,'search')
    }
  }

  refresh() {
    this.inboxTable(this.refreshbutton, this.refreshsearch);
  }

  customSort(event: SortEvent) {
    event.data?.sort((data1, data2) => {
      if (event.field === 'timeZone') {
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

  onBackClick(refreshGrid: boolean) {
    this.isInboxDetails = false
    if(refreshGrid) {
     this.refresh();
    }
    
  }

  ngOnDestroy(): void {
    this.modalService.dismissAll();
  }
}
