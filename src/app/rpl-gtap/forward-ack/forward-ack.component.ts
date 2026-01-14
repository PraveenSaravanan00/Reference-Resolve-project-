import { Component, OnInit, ViewChild, ChangeDetectorRef, QueryList, ViewChildren, OnDestroy} from '@angular/core';
import { formatDate } from '@angular/common';
import { Table } from 'primeng/table';
import { WorkOrderService } from '../../work-order/service/work-order.service';
import { CommonService, ToasterService } from 'src/app/core';
import * as moment from 'moment';
import { Common, WorkOrder } from 'src/app/core/constants/messages';
import { NgbTooltip, NgbModal, ModalDismissReasons} from '@ng-bootstrap/ng-bootstrap';
import { statusCode } from 'src/app/core/constants/constants';
import { GTAP_TABLE } from '../gtap-column';
import { Subscription } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { BarcodeScannerLivestreamComponent } from 'ngx-barcode-scanner';
import { GtapService } from 'src/app/_services/gtap.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-new-order',
  templateUrl: './forward-ack.component.html',
  styleUrls: ['./forward-ack.component.scss']
})
export class ForwardAckComponent {

  protected subscriptions: Subscription[] = [];
    userName: string | null = sessionStorage.getItem('userName');
    role: string | null = sessionStorage.getItem('role') ?? 'NA';
    roleType: string | null = sessionStorage.getItem('roleType') ?? 'NA';
    country: string | null = sessionStorage.getItem('country') ?? 'NA';
    region: string | null = sessionStorage.getItem('region') ?? 'NA';
  
    statusCode: any = statusCode;
    commonMessages: any = Common;
    woTable: any = GTAP_TABLE;
    columns: any = JSON.parse(JSON.stringify(this.woTable.FAW_ACK));
    combinedFilter: string = '';
    partData: any;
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
    today: any = new Date();
    getMaxDate(): any {
       return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
     }
   
     getMinDate(): any {
       return formatDate(<any>moment().subtract(2, 'months'), 'yyyy-MM-dd', 'en');
     }
  
    isLoadingPopup: boolean = false;
    isLoading: boolean = false;
    @ViewChild('dt1') dt1!: Table;
    sdmColumns = this.woTable.SDM_COLUMNS;
    defauleCols: any[] = this.woTable.DEFAULT_COLS;
    cols: any[] = JSON.parse(JSON.stringify(this.woTable.FAW_ACK));
    tabledata: any[] = [];
    filteredValues: any[] = [];
    reportData: any[] = [];
    searchReqtype: string = 'Forward';
    first = 0
    pageNo = 0;
    sortBy = 'releaseDateAndTime';
    sortOrder = -1;
    totalRecords = 0;
    pageSize = 20;
    @ViewChildren(NgbTooltip) partTooltips!: QueryList<any>;
    tooltipRefs: { [key: string]: NgbTooltip } = {};
    selectedWOList: any[] = [];
    showAssignmentMessage = false;
    showDetailView: boolean = false;
    visibleAttachmentDialog = false;
    selectedWO: any;
    oldLanguage: any
    countResponse: any
    closeResult = '';
    @ViewChild('scanner') scanner!: BarcodeScannerLivestreamComponent;
    showScanner = false;
    barcodeValue:any;
    scannerEnabled = false;
    Reason:any;  
    barcodePreview: string | null = null;
    barcodeFileName: string | null = null;
    imageUploadLimit: number = 3;
    uploadFileList: any[] = [];
    @ViewChild('fileUpload') fileUpload: any;
    isMobileView: boolean = false;
    snapshotFiles: any[] = [];
    isSkip:number = 0;
    visibleDialog : boolean = false;
    message:string = 'Do you want to acknowledge this record?';
    rejectDialog : boolean = false;
    barcodeDialog : boolean = false;
    constructor(
      private toasterService: ToasterService,
      private workOrderService: WorkOrderService,
      private gtapService : GtapService,
      private commonService: CommonService,
      private changeDetector: ChangeDetectorRef,
      private translateService: TranslateService,
      private modalService: NgbModal,) { }
    
    ngOnInit(): void {
        sessionStorage.removeItem('filter');
        this.changeDetector.detectChanges();
        this.isMobileView = window.innerWidth <= 768;
      }
    
      ngDoCheck(): void {
        this.getLanguage();
      }
    
      getLanguage() {
       let language = localStorage.getItem('selectedLanguage') || 'en';
       if(this.oldLanguage && this.oldLanguage !== language) {
        this.getTableData();
       }
       this.oldLanguage = language;
       this.translateService.use(language);
      }
      
      getTranslation(key: string) {
        return this.translateService.instant(key);
      }
      
      saveFilter() {
        let filter = {
          calenderDate : this.calenderDate,
          combinedFilter: this.combinedFilter,
        }
        sessionStorage.setItem('filter', JSON.stringify(filter));
      }
    
    
      isFilterApplied() {
        let filter: any = JSON.parse(sessionStorage.getItem('filter') || '{}' );
        if(filter && (filter.combinedFilter || filter.calenderDate?.startDate)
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
        this.getTableData();
      }
    
      /**Get the Report Data and display it in Table **/
      getTableData(exportFlag?: boolean) {
        this.combinedFilter = this.combinedFilter ? this.combinedFilter.replace(/\s+/g, '').trim() : '';
        this.saveFilter();
        this.isLoading = true;
        const dataSet: any = {
        "searchReqtype": this.searchReqtype,
        "fromDate": this.getstartdate,
        "toDate": this.getenddate,
        "role": this.role,
        "userName": this.userName,
        "timeZone": sessionStorage.getItem('timezone'),
        "region": this.region,
        "pageNumber": this.pageNo,
        "pageSize": this.pageSize,
        "commonSearch": this.combinedFilter,
        "exportFlag": exportFlag ? exportFlag : false,
        "sortBy": this.sortOrder === -1 ? 'desc' : 'asc' 
        };
        const subscription = this.gtapService.getGtapWorkOrder(dataSet).subscribe({
          next: (res: any) => {
            this.isLoading = false;
            this.modalService.dismissAll();
            // this.calenderDate =  this.getstartdate 
            if(exportFlag) {
              let data = res['output']?.fseInboxResponseList?.map((i: any) => ({ ...i, selcetedFse: null}));
              this.downloadExcel(data);
            } else {
              this.tabledata = res['output']?.fseInboxResponseList?.map((i: any) => ({ ...i, selcetedFse: null}));
              this.totalRecords = res['output']?.totalRecords || 0;
              if(this.selectedWOList.length) {
                this.selectedWOList = this.selectedWOList.filter(item => {
                  return this.tabledata.find((temp: any) => temp.soNumber === item.soNumber)
                })
                this.onSelect(true);
              }
              this.filteredValues = this.tabledata;
              this.commonService.setGtapCountChange(res['output']?.countResponse || {});
              this.countResponse = res['output'].countResponce;
              // this.customSort({sortField: this.sortBy, sortOrder: this.sortOrder});
            }
            
            // this.commonService.setSingleCountChange(res['output'].countResponce, 'newOrders');
            this.changeDetector.detectChanges();
          },
          error: error => {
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
        if(!sessionStorage.getItem('appliedFilter')) {
          this.first = event.first;
          this.pageNo = event.first/event.rows;
          this.pageSize = event.rows;
          this.sortBy = event.sortField;
          this.sortOrder = event.sortOrder;
    
        }
        sessionStorage.removeItem('appliedFilter');
        if((previousPage == this.pageNo && prevPageSize == this.pageSize && this.tabledata.length)) {
          this.customSort(event);
        } else {
          this.getTableData(); 
        }
      }
    
      onChange(date: any, key?:any) {
        if (date.startDate && date.endDate) {
          try {
            let startDate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
            let endDate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');
            if(this.getstartdate !== startDate || this.getenddate !== endDate) {
              if(key == "SLA_COMMITTED_DATE"){
                this.getstartdate ='';
                this.getenddate = '';
              }else{
                this.getstartdate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
                this.getenddate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');
              }
              // this.getTableData();
            }
          } catch (e) { }
        }
      }
    
      customSort(event: any) {
        this.sortBy = event.sortField
        this.sortOrder = event.sortOrder;
        if(event.sortField === 'releaseDateAndTime') {
          this.getTableData();
        } else {
          this.tabledata!.sort((data1: any, data2: any) => {
            if (event.sortField === 'createdDateAndTime' || event.sortField === 'scheduledDateAndTime' || event.sortField === 'updatedOn' || event.sortField === 'customerReqDeliveryDate' || event.sortField === 'partDeliveredDateAndTime' || event.sortField === 'releaseDateAndTime') {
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
    
        // detailspage(item: any) {
        //   this.commonService.setData('workorderDetails', { ...item, searchReqtype: this.searchReqtype, filterDates: { startDate: this.getstartdate, endDate: this.getenddate } });
        //   this.showDetailView = true;
        // }
    
      /**Download Excel */
      downloadExcel(filteredValues: any[]) {
        this.reportData = [];
        for(let row of filteredValues) {
          let exportObj: any = {};
          for(let column of this.columns) {
            exportObj[this.translateService.instant(column.header)] = row[column.field];
          }
          this.reportData.push(exportObj);
        }
        this.commonService.exportAsExcelFile(this.reportData, 'GTAAP_Report');
      }

      fetchPartDetails(rowData: any) {
        const tooltip = this.tooltipRefs[rowData.soNumber];
        if (tooltip.isOpen()) {
          tooltip.close();
        } else {
          this.partData = [];
          const tooltip = this.tooltipRefs[rowData.soNumber];
          if (tooltip) tooltip.open();
          this.isLoadingPopup = true;
          let body = {
            requestType: this.searchReqtype,
            userName: this.userName,
            workOrder: rowData.soNumber
          }
          const subscription = this.workOrderService.getPartDetails(body).subscribe((res: any) => {
            this.isLoadingPopup = false;
            this.partData = res.output;
          })
          this.subscriptions.push(subscription);
        }
      }
    
      ngAfterViewChecked(): void {
        this.tooltipRefs = {};
        this.partTooltips.forEach(tooltip => {
          this.tooltipRefs[tooltip._elementRef.nativeElement.id] = tooltip;
        });
      }
    
      openScanner() {
        this.barcodeDialog = true;
        this.rejectDialog = false
        this.isLoadingPopup = true
        this.barcodeValue = '';
        this.showScanner = true;
        setTimeout(() => {
          this.scanner?.start();
          this.isLoadingPopup = false
        }, 100);
      }

      onValueChanges(value: any) {
        this.barcodeValue = value.codeResult.code;
      }

      barcodeSave(){
        this.scanner?.stop();
        this.acknowledgeAcceptReject('Rejected')
      }
    
      cancelAllRequests() {
        if (!this.subscriptions) {
          return;
        }
        this.subscriptions.forEach(s => s.unsubscribe());
        this.subscriptions = [];
      }
    
      onSelect(event: any) {
        this.showAssignmentMessage = false;
        if(this.selectedWOList.length) {
          let data = this.selectedWOList[0];
          let array = this.selectedWOList.filter(item => item.serviceProviderId !== data.serviceProviderId);
          if(array.length) {
            this.showAssignmentMessage = true;
          }
        }
      }
    
      showModalDialog(content: any,type:string) {
        this.modalService.open(content, {
          ariaLabelledBy: 'modal-basic-title',
          windowClass: type === 'Filter' ? 'modalPopUpRight' : '',
          size: type === 'Filter' ? 'lg' : 'sm',
          scrollable: true,
          centered: type === 'Filter' ? false : true
        }).result.then((result) => {
          this.closeResult = `${this.translateService.instant('Closed with')}: ${result}`;
        }, (reason) => {
          this.closeResult = `${this.translateService.instant('Dismissed')} ${this.getDismissReason(reason)}`;
        });
      }

      acknowledgeAcceptReject(type:string){
        this.visibleDialog = false
        if(type === 'Accepted'){
          this.acceptOrReject(type)
        }else{
          this.rejectDialog = true
        }
      }

      acceptOrReject(type:string){
         let soNumbers = this.selectedWOList.map((item)=>item.soNumber);
            let dataSet = {
            "status": type,
            "soNumbers": soNumbers,
            "userName": this.userName,
            "role": this.role,
            "reason": this.Reason,
            "barcode":this.barcodeValue,
            "isAttachment":type === 'Accepted' ? 0 : this.uploadFileList.length,
            "isSkip": type === 'Accepted' ? 0 : this.isSkip
            }
            const subscription = this.gtapService.getAcceptReject(dataSet).subscribe({
              next : (res:any) =>{
                if(res && res.status){
                  Swal.fire({
                    title: this.translateService.instant('Success'),
                    icon: 'success',
                    text: res.message
                  });
                  this.cancelReject();
                  this.getTableData();
                }
              },
              error : (error:any) => {
                console.log('error',error)
              }
            })
            this.subscriptions.push(subscription);
      }

      skipClick(){
        this.isSkip = 1
        this.rejectDialog = false
        this.acceptOrReject('Rejected')
      }

      saveReject(){
        this.isSkip = 0;
        this.rejectDialog = false
        this.acceptOrReject('Rejected')
      }

      uploadCommon() {
        let soNumbers = this.selectedWOList.map(item => item.soNumber);

        let formData = new FormData();

        let files = this.isMobileView ? this.snapshotFiles : this.uploadFileList;
        if (files && files.length) {
          for (let file of files) {
            formData.append('file', file); 
          }
        }

        formData.append('requestType', 'GTAP');
        formData.append('key', JSON.stringify(soNumbers)); 

        const subscription = this.gtapService.getUploadCommon(formData).subscribe({
          next: (res: any) => {
            console.log('resUploadCommon', res);
          },
          error: (error: any) => {
            console.error('error', error);
          }
        });

        this.subscriptions.push(subscription);
      }

      cancelReject(){
        this.barcodeValue = '';
        this.Reason = '';
        this.uploadFileList = [];
        this.snapshotFiles = [];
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

      onFileDrag(event: any) {
        this.uploadFile(event.dataTransfer.files);
      }
    
      onFileSelect(event: any) {
        this.uploadFile(event.target.files);
      }
    
      uploadFile(selectedFiles?: any) {
        let files = selectedFiles ? selectedFiles : [];
        if (files.length > (this.imageUploadLimit - this.uploadFileList.length)) {
          this.toasterService.showToast(this.getTranslation('Only 3 files allowed to upload'), 'warning');
          return;
        } else {
          for (var i = 0; i < files.length; i++) {
            if (!files[i].type.includes('image/')) {
              this.toasterService.showToast(this.getTranslation('Only image files are allowed'), 'warning');
              return false;
            } else if(files[i].type.includes('image/') && !this.checkValidImageSize(files[i].size)) {
              this.toasterService.showToast(this.getTranslation('Image size should not exceed 2MB.'), 'warning');
              return false;
            } else if (this.chckDuplicateFile(this.uploadFileList, files[i]) > 0) {
              this.toasterService.showToast(this.getTranslation('Same file cannot be Uploaded again'), 'warning');
              return false;
            } else {
              this.uploadFileList.push(files[i]);
              this.uploadCommon()
           }
          }
        }
        this.fileUpload.nativeElement.value='';
      }

      onSnapshotFileChange(event: Event, index: number): void {
        const input = event.target as HTMLInputElement;
        const files = input.files ? Array.from(input.files) : [];

        if (files.length > (this.imageUploadLimit - this.snapshotFiles.length)) {
          this.toasterService.showToast(this.getTranslation('Only 3 files allowed to upload'), 'warning');
          return;
        }

        for (let file of files) {
          if (!file.type.includes('image/')) {
            this.toasterService.showToast(this.getTranslation('Only image files are allowed'), 'warning');
            return;
          } else if (file.type.includes('image/') && !this.checkValidImageSize(file.size)) {
            this.toasterService.showToast(this.getTranslation('Image size should not exceed 2MB.'), 'warning');
            return;
          } else if (this.chckDuplicateFile(this.snapshotFiles, file) > 0) {
            this.toasterService.showToast(this.getTranslation('Same file cannot be Uploaded again'), 'warning');
            return;
          } else {
            this.snapshotFiles.push(file);
            this.uploadCommon();
          }
        }
      }

      checkValidImageSize(size: number) {
        return Math.floor(size / 1024 ** 2) < 2;
      }

      chckDuplicateFile(files: any[], currentFile: any) {
        return files.filter((file)=>file.name === currentFile.name).length
      }

      removeSelectedFile(index: number) {
        this.uploadFileList.splice(index, 1);
        this.fileUpload.nativeElement.value='';
       }

       triggerSnapshotUpload(index: number): void {
        const input = document.getElementById('fileUpload' + index) as HTMLInputElement;
        input?.click();
      }
    
      ngOnDestroy() {
       this.cancelAllRequests(); 
      }  
}
