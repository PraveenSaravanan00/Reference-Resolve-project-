import { Component, ViewChild, ChangeDetectorRef } from '@angular/core';
import { formatDate } from '@angular/common';
import { Table } from 'primeng/table';
import * as moment from 'moment';
import { Common } from 'src/app/core/constants/messages';
import { CommonService } from 'src/app/core/common.service';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Subscription } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { ToasterService } from 'src/app/core';
import { VENDOR_TABLE } from '../../admin-table-columns';
import { VendorService } from 'src/app/_services/vendor.service';

const tabledata = [
  { vendorName: "TechNova Solutions", vendorId: "VND001", location: "Sector 21", region: "North", country: "India", city: "Gurgaon", status: "active" },
  { vendorName: "GlobalMart Inc.", vendorId: "VND002", location: "Downtown", region: "Midwest", country: "USA", city: "Chicago", status: "inactive" },
  { vendorName: "EcoBuild Supplies", vendorId: "VND003", location: "Docklands", region: "Victoria", country: "Australia", city: "Melbourne", status: "active" },
  { vendorName: "NordicTech AB", vendorId: "VND004", location: "Kista", region: "Stockholm County", country: "Sweden", city: "Stockholm", status: "inactive" },
  { vendorName: "Zenith Traders", vendorId: "VND005", location: "Andheri East", region: "West", country: "India", city: "Mumbai", status: "active" },
  { vendorName: "Skyline Logistics", vendorId: "VND006", location: "Shinjuku", region: "Kanto", country: "Japan", city: "Tokyo", status: "active" },
  { vendorName: "GreenLeaf Organics", vendorId: "VND007", location: "Soho", region: "London", country: "UK", city: "London", status: "inactive" },
  { vendorName: "FusionTech Ltd.", vendorId: "VND008", location: "Silicon Valley", region: "California", country: "USA", city: "San Jose", status: "active" },
  { vendorName: "Oceanic Exports", vendorId: "VND009", location: "Port Louis", region: "Central", country: "Mauritius", city: "Port Louis", status: "inactive" },
  { vendorName: "BrightPath Systems", vendorId: "VND010", location: "Banani", region: "Dhaka", country: "Bangladesh", city: "Dhaka", status: "active" },
  { vendorName: "Alpine Gear", vendorId: "VND011", location: "Zurich West", region: "Zurich", country: "Switzerland", city: "Zurich", status: "inactive" },
  { vendorName: "MetroTech Services", vendorId: "VND012", location: "Brooklyn", region: "New York", country: "USA", city: "New York", status: "active" },
  { vendorName: "SolarGrid Energy", vendorId: "VND013", location: "Cape Town CBD", region: "Western Cape", country: "South Africa", city: "Cape Town", status: "active" },
  { vendorName: "NextGen Retail", vendorId: "VND014", location: "Karama", region: "Dubai", country: "UAE", city: "Dubai", status: "inactive" },
  { vendorName: "Quantum Systems", vendorId: "VND015", location: "La Défense", region: "Île-de-France", country: "France", city: "Paris", status: "active" },
  { vendorName: "BluePeak Ventures", vendorId: "VND016", location: "Richmond", region: "British Columbia", country: "Canada", city: "Vancouver", status: "inactive" },
  { vendorName: "UrbanNest Interiors", vendorId: "VND017", location: "Colaba", region: "West", country: "India", city: "Mumbai", status: "active" },
  { vendorName: "ByteWorks", vendorId: "VND018", location: "Cyberjaya", region: "Selangor", country: "Malaysia", city: "Kuala Lumpur", status: "inactive" },
  { vendorName: "TerraLink Mining", vendorId: "VND019", location: "Antofagasta", region: "North", country: "Chile", city: "Antofagasta", status: "active" },
  { vendorName: "NovaMed Supplies", vendorId: "VND020", location: "Ramat Gan", region: "Tel Aviv", country: "Israel", city: "Tel Aviv", status: "active" }
];

@Component({
  selector: 'app-vendor-list',
  templateUrl: './vendor-list.component.html',
  styleUrls: ['./vendor-list.component.scss'],
})
export class VendorListComponent {
  protected subscriptions: Subscription[] = [];
  userName: string | null = sessionStorage.getItem('userName');
  role: string | null = sessionStorage.getItem('role') ?? 'NA';
  region: string | null = sessionStorage.getItem('region') ?? 'NA';

  filterData: any;
  commonMessages: any = Common;
  vendorTable: any = VENDOR_TABLE;
  columns: any = JSON.parse(JSON.stringify(this.vendorTable.Vendor));
  combinedFilter: string = '';
  getstartdate: any = moment().subtract(2, 'months').format('YYYY-MM-DD');
  getenddate: any = moment().add(0, 'months').format('YYYY-MM-DD');
  calenderDate!: any;
  getdefaultDate = (formatDate(this.getstartdate, 'yyyy/MM/dd', 'en') + '-' + formatDate(this.getenddate, 'yyyy/MM/dd', 'en'));
  ranges: any = {
    'Today': [moment(), moment()],
    'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
    'Last 7 Days': [moment().subtract(6, 'days'), moment()],
    'Last 30 Days': [moment().subtract(29, 'days'), moment()],
    'This Month': [moment().startOf('month'), moment().endOf('month')]
  }
  regionList: any[] = [];
  filterVendorId: string = '';
  filterRegion: string = '';
  filterStatus: string = '';
  statusList: any[] = [{ label: 'Active', value: 'Active' }, { label: 'Inactive', value: 'Inactive' }];
  vendorDropdownList: any[] = [];

  today: any = new Date();
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }

  getMinDate(): any {
    return formatDate(<any>moment().subtract(2, 'months'), 'yyyy-MM-dd', 'en');
  }

  cols: any[] = JSON.parse(JSON.stringify(this.vendorTable.Vendor));
  isLoading: boolean = false;
  showDetailView: boolean = false;
  searchReqtype: string = 'Pending';
  tabledata: any[] = [];
  filteredValues: any[] = [];
  originalTableData: any = [];
  first = 0
  pageNo = 0;
  sortBy = 'updatedOn';
  sortOrder = -1;
  totalRecords = 0;
  pageSize = 20;
  @ViewChild('dt1') dt1!: Table;
  selectedWOList: any[] = [];
  oldLanguage: any
  closeResult = '';
  reportData: any[] = [];
  selectedVendor: any
  isUpdateVendor = false;
  action = 'view'
  isAllSelected: boolean = false;
  selectedPrimaryVendor: any;
  selectedCentralVendor: any;

  constructor(private toasterService: ToasterService, private vendorService: VendorService, private changeDetector: ChangeDetectorRef, private commonService: CommonService,
    private translateService: TranslateService, private modalService: NgbModal,
  ) { }

  ngOnInit(): void {
    this.getFilterData();
    this.getVendorDropdownList();
    sessionStorage.removeItem('filter');
    this.changeDetector.detectChanges();
  }

  ngDoCheck(): void {
    this.getLanguage();
  }

  getLanguage() {
    let language = localStorage.getItem('selectedLanguage') || 'en';
    if (this.oldLanguage && this.oldLanguage !== language) {
      this.getTableData();
    }
    this.oldLanguage = language;
    this.translateService.use(language);
  }

  getTranslation(key: string) {
    return this.translateService.instant(key);
  }

  getFilterData() {
    const subscription = this.vendorService.getFilterData().subscribe({
      next: (res: any) => {
        this.filterData = res?.output || {};
        this.regionList = this.filterData?.countryList || [];
        this.regionList = this.regionList.map((region: any) => {
          region.label = region.region;
          region.value = region.region;
          return region;
        })
        this.regionList = Array.from(
          new Map(this.regionList.map(item => [item.value, item])).values()
        );
      },
      error: () => {
      }
    })
    this.subscriptions.push(subscription);
  }

  getVendorDropdownList() {
    const subscription = this.vendorService.getVendorList({}).subscribe({
      next: (res: any) => {
        const vendors = res?.output?.vendorList || [];
        this.vendorDropdownList = vendors.map((vendor: any) => ({
          label: vendor.vendorName,
          value: vendor.vendorId
        }));
      },
      error: () => {
        this.vendorDropdownList = [];
      }
    })
    this.subscriptions.push(subscription);
  }

  getTableData(exportFlag?: boolean) {
    this.combinedFilter = this.combinedFilter ? this.combinedFilter.replace(/\s+/g, '').trim() : '';
    this.saveFilter();
    this.isLoading = true;
    const dataSet = {
      "userName": this.userName,
      "role": this.role,
      "pageNumber": this.pageNo,
      "pageSize": this.pageSize,
      "exportFlag": exportFlag,
      "sortBy": "asc",
      "vendorID": this.filterVendorId || '',
      "region" : this.filterRegion || '',
      "status" : this.filterStatus || ''
    }
    const subscription = this.vendorService.getVendorList(dataSet).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.modalService.dismissAll();
        if (exportFlag) {
          this.downloadExcel(res['output']?.vendorList || []);
        } else {
          this.tabledata = res['output']?.vendorList || [];
          this.filteredValues = this.tabledata;
          this.totalRecords = res['output']?.totalRecords || 0;
          this.selectedWOList = [];
          this.isAllSelected = false;
        }
      },
      error: () => {
        this.isLoading = false;
        this.toasterService.showToast(this.translateService.instant('Unable to fetch the record. Please check your internet connection or try again.'), 'error');
        this.tabledata = [];
      }
    })
    this.subscriptions.push(subscription);
  }

  resetPagination() {
    this.pageNo = 0;
    this.totalRecords = 0;
  }

  paginate(event: any) {
    let previousPage = this.pageNo;
    let prevPageSize = this.pageSize;
    this.first = event.first;
    this.pageNo = event.first / event.rows;
    this.pageSize = event.rows;
    this.sortBy = event.sortField;
    this.sortOrder = event.sortOrder;
    if ((previousPage == this.pageNo && prevPageSize == this.pageSize && this.tabledata.length)) {
      this.customSort(event);
    } else {
      this.getTableData();
    }
  }

  onChange(date: any, key?: any) {
    if (date.startDate && date.endDate) {
      try {
        let startDate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
        let endDate = formatDate(date.endDate.subtract(0, 'day'), 'yyyy-MM-dd', 'en');
        if (this.getstartdate !== startDate || this.getenddate !== endDate) {
          this.getstartdate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
          this.getenddate = formatDate(date.endDate.subtract(0, 'day'), 'yyyy-MM-dd', 'en');
        }
      } catch (e) { }
    }
  }

  saveFilter() {
    let filter = {
      calenderDate: this.calenderDate,
      combinedFilter: this.combinedFilter,
    }
    sessionStorage.setItem('filter', JSON.stringify(filter));
  }

  isFilterApplied() {
    let filter: any = JSON.parse(sessionStorage.getItem('filter') || '{}');
    if (filter && (filter.combinedFilter || filter.calenderDate?.startDate)
    ) {
      return true
    }
    return false;
  }

  reset() {
    this.combinedFilter = '';
    this.getstartdate = moment().subtract(2, 'months').format('YYYY-MM-DD');
    this.getenddate = moment().add(0, 'months').format('YYYY-MM-DD');
    this.getdefaultDate = (formatDate(this.getstartdate, 'yyyy/MM/dd', 'en') + '-' + formatDate(this.getenddate, 'yyyy/MM/dd', 'en'));
    this.calenderDate = '';
    this.filterVendorId = '';
    this.filterRegion = '';
    this.filterStatus = '';
    this.resetPagination();
    this.getTableData();
  }

  updateVendor(vendor: any) {
    this.action = 'Update';
    this.showDetailView = true;
    this.selectedVendor = vendor;
  }

  viewVendor(vendor: any) {
    this.action = 'View';
    this.showDetailView = true;
    this.selectedVendor = vendor;
  }

  toggleSelectAll(event: any) {
    if (event.checked) {
      this.selectedWOList = [...this.tabledata];
      this.isAllSelected = true;
    } else {
      this.selectedWOList = [];
      this.isAllSelected = false;
    }
      this.dt1.selection = this.selectedWOList;
    this.changeDetector.detectChanges();
  }

  customSort(event: any) {
    this.sortBy = event.sortField
    this.sortOrder = event.sortOrder;
    if (event.sortField === 'updatedOn') {
      this.getTableData();
    } else {
      this.tabledata!.sort((data1: any, data2: any) => {
        if (event.sortField === 'createdDateAndTime' || event.sortField === 'scheduledDateAndTime' || event.sortField === 'updatedOn' || event.sortField === 'partDeliveredDateAndTime' || event.sortField === 'releaseDateAndTime') {
          data1 = { ...data1, [event.sortField]: data1[event.sortField].replace('.', ':') };
          data2 = { ...data2, [event.sortField]: data2[event.sortField].replace('.', ':') }
          let value1 = (data1[event.sortField] && data1[event.sortField].toUpperCase() === 'NA') ? null : moment(data1[event.sortField]);
          let value2 = (data2[event.sortField] && data2[event.sortField].toUpperCase() === 'NA') ? null : moment(data2[event.sortField]);
          let result = null;

          if (value1 == null && value2 != null)
            result = -1;
          else if (value1 != null && value2 == null)
            result = 1;
          else if (value1 == null && value2 == null)
            result = 0;
          else
            result = moment(value1).isBefore(value2) ? -1 : (moment(value1).isAfter(value2)) ? 1 : 0;

          return (event.sortOrder! * result);
        } else {
          let value1 = event.sortField === 'assignedFse' ? data1.fseDropdownResponse.fseFullName +
            ' - ' + data1.fseDropdownResponse.techId : data1[event.sortField!];
          let value2 = event.sortField === 'assignedFse' ? data2.fseDropdownResponse.fseFullName +
            ' - ' + data2.fseDropdownResponse.techId : data2[event.sortField!];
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

          return (event.sortOrder! * result);
        }
      });
    }

  }

  /**Download Excel */
  downloadExcel(filteredValues: any[]) {
    this.reportData = [];
    for (let row of filteredValues) {
      let exportObj: any = {};
      for (let column of this.columns) {
        exportObj[this.translateService.instant(column.header)] = row[column.field];
      }
      this.reportData.push(exportObj);
    }
    this.commonService.exportAsExcelFile(this.reportData, 'vendor_Report');
  }

  getFormatedLabel(key: string) {
    return key.replace(/(?!^)([A-Z]|\d+)/g, " $1");
  }

  onSelect(event: any) {

  }

  showModalDialog(content: any) {
    if (!this.calenderDate?.startDate && !this.calenderDate?.endDate) {
      this.calenderDate = '';
    }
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

openMapVendorModal(content: any) {
  this.selectedPrimaryVendor = null;
  this.selectedCentralVendor = null;
  
  this.modalService.open(content, {
    ariaLabelledBy: 'modal-basic-title',
    windowClass: 'modalPopUpRight',
    centered: true, // This centers the modal
    size: 'lg',
    backdrop: 'static',
    keyboard: true
  }).result.then((result) => {
    this.closeResult = `${this.translateService.instant('Closed with')}: ${result}`;
  }, (reason) => {
    this.closeResult = `${this.translateService.instant('Dismissed')} ${this.getDismissReason(reason)}`;
  });
}

  submitMapVendor(modal: any) {
    if (!this.selectedPrimaryVendor || !this.selectedCentralVendor) {
      this.toasterService.showToast(this.translateService.instant('Please select both Primary and Central vendors'), 'warn');
      return;
    }

    const mappingData = {
      selectedVendors: this.selectedWOList.map(vendor => vendor.vendorId),
      primaryVendor: this.selectedPrimaryVendor,
      centralVendor: this.selectedCentralVendor
    };

    // const subscription = this.vendorService.mapVendors(mappingData).subscribe({
    //   next: (res: any) => {
    //     this.toasterService.showToast(this.translateService.instant('Vendors mapped successfully'), 'success');
    //     this.selectedWOList = [];
    //     this.isAllSelected = false;
    //     modal.dismiss('success');
    //     this.getTableData();
    //   },
    //   error: () => {
    //     this.toasterService.showToast(this.translateService.instant('Error mapping vendors'), 'error');
    //   }
    // });
    // this.subscriptions.push(subscription);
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

  onBack(event: any) {
    this.showDetailView = false;
    if (!event) this.getTableData();
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }
}