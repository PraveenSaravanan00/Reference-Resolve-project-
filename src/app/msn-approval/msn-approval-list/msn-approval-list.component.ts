import { Component, ChangeDetectorRef, ViewChild } from '@angular/core';
import { ToasterService } from 'src/app/core';
import { Common } from 'src/app/core/constants/messages';
import { Subscription } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { MsnApprovalService } from 'src/app/_services/msn-approval.service';
import { MSN_APPROVAL_TABLE } from '../msn-approval-columns';
import { DisplayImagesComponent } from 'src/app/shared/component/display-images/display-images.component';
@Component({
  selector: 'app-msn-approval-list',
  templateUrl: './msn-approval-list.component.html',
  styleUrls: ['./msn-approval-list.component.scss']
})
export class MsnApprovalListComponent {
    @ViewChild(DisplayImagesComponent) imageComponent!: DisplayImagesComponent;
  isApprove: boolean = false;
  protected subscriptions: Subscription[] = [];
  userName: string | null = sessionStorage.getItem('userName');
  role: string | null = sessionStorage.getItem('role') ?? 'NA';
  roleType: string | null = sessionStorage.getItem('roleType') ?? 'NA';
  country: string | null = sessionStorage.getItem('country') ?? 'NA';
  region: string | null = sessionStorage.getItem('region') ?? 'NA';
  commonMessages: any = Common;
  msn_approval_table: any = MSN_APPROVAL_TABLE;
  columns: any = JSON.parse(JSON.stringify(this.msn_approval_table.MSN_APPROVAL));
  isLoading: boolean = false;
  cols: any[] = JSON.parse(JSON.stringify(this.msn_approval_table.MSN_APPROVAL));
  tabledata: any[] = [];
  first = 0
  pageNo = 0;
  sortBy = 'releaseDateAndTime';
  sortOrder = -1;
  totalRecords = 0;
  pageSize = 20;
  selectedWOList: any[] = [];
  showAssignmentMessage = false;
  showDetailView: boolean = false;
  oldLanguage: any
  Reason: any;
  isMobileView: boolean = false;
  visibleDialog: boolean = false;
  approveMessage: string = 'Do you want to Approve this record?';
  rejectMessage: string = 'Do you want to Reject this record?';
  imageUrl : any[] = [];
  showImage:boolean = false;
  constructor(
    private toasterService: ToasterService,
    private msnApprovalSerice: MsnApprovalService,
    private changeDetector: ChangeDetectorRef,
    private translateService: TranslateService,
  ) { }

  ngOnInit(): void {
    this.isMobileView = window.innerWidth <= 768;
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

  getTableData(exportFlag?: boolean) {
    this.isLoading = true;
    const dataSet: any = {
      region: sessionStorage.getItem('region') ?? 'NA',
      "pageNumber": this.pageNo,
      "pageSize": this.pageSize,
    }
    const subscription = this.msnApprovalSerice.getMsnList(dataSet).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.tabledata = res['output']?.woList || [];
        this.totalRecords = res['output']?.totalCount || 0;
        this.customSort()
        this.changeDetector.detectChanges();
      }, error: error => {
        this.isLoading = false;
        this.toasterService.showToast(this.translateService.instant('Unable to fetch the record. Please check your internet connection or try again.'), 'error');
        this.tabledata = [];
      }
    })
    this.subscriptions.push(subscription);
  }

  paginate(event: any) {
    let previousPage = this.pageNo;
    let prevPageSize = this.pageSize;
    this.first = event.first;
    this.pageNo = event.first / event.rows;
    this.pageSize = event.rows;
    this.sortBy = event.sortField;
    this.sortOrder = event.sortOrder;
    this.getTableData();
  }

  cancelAllRequests() {
    if (!this.subscriptions) {
      return;
    }
    this.subscriptions.forEach(s => s.unsubscribe());
    this.subscriptions = [];
  }

  onRowSelect(event: any) {
    this.checkVendorAssignment();
  }

  onRowUnselect(event: any) {
    this.checkVendorAssignment();
  }

  onHeaderCheckboxToggle(event: any) {
    this.checkVendorAssignment();
  }

  checkVendorAssignment() {
    this.showAssignmentMessage = false;
    if (this.selectedWOList.length > 0) {
      let firstVendor = this.selectedWOList[0].serviceProviderId;
      let differentVendors = this.selectedWOList.filter(item =>
        item.serviceProviderId !== firstVendor
      );
      if (differentVendors.length > 0) {
        this.showAssignmentMessage = true;
      }
    }
  }

  acknowledgeAcceptReject(type: string) {
    this.visibleDialog = false
    if (type === 'Approved' || type === 'Rejected') {
      this.approveOrReject(type)
    }
  }

  approveOrReject(type: string) {
    let soNumbers = this.selectedWOList.map((item) => item.woNumber);
    let dataSet = {
      "status": type,
      "soNumbers": soNumbers,
      "userName": this.userName,
    }
    const subscription = this.msnApprovalSerice.getApproveReject(dataSet).subscribe({
      next: (res: any) => {
        if (res && res.status) {
          Swal.fire({
            title: this.translateService.instant('Success'),
            icon: 'success',
            text: res.message
          });
          this.getTableData();
        }
      },
      error: (error: any) => {
        console.error('error', error)
      }
    })
    this.subscriptions.push(subscription);
  }

  customSort() {
    if (this.sortBy) {
      this.tabledata.sort((a, b) => {
        const valueA = a[this.sortBy];
        const valueB = b[this.sortBy];
        let result = 0;
        if (valueA == null) return -1;
        if (valueB == null) return 1;
        if (typeof valueA === 'string' && typeof valueB === 'string') {
          result = valueA.localeCompare(valueB);
        } else {
          result = valueA < valueB ? -1 : valueA > valueB ? 1 : 0;
        }
        return this.sortOrder * result;
      });
    }
  }

  showAttachedImages(url: string) {
    let images = url ?  url.split(',') : [];
    this.imageUrl = images;
    this.imageComponent.imageClick(0);
  }

  ngOnDestroy() {
    this.cancelAllRequests();
  }
}
