import { formatDate } from '@angular/common';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import * as moment from 'moment';
import { Table } from 'primeng/table';
import Swal from 'sweetalert2';
import { CiscoInboxService } from './services/cisco-inbox.service';
import { SortEvent } from 'primeng/api';
import { Common } from 'src/app/core/constants/messages';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-cisco',
  templateUrl: './cisco.component.html',
  styleUrls: ['./cisco.component.scss']
})
export class CiscoComponent implements OnInit, OnDestroy {
  commonMessages: any = Common;
  isLoading: boolean = false;
  isCaseSearchSuccessfull = false;
  ticketstatus: any = '';
  sono: any = '';
  ticket: any = '';
  tabledata = [];
  msnid: any = "";
  newsoid: any = "";
  NewTicketSoDetails: any[] = [];
  caseParts: any[] = [{}];
  partsSearch: any[] = [];
  ciscoForm!: UntypedFormGroup;
  ticketNumber: any;
  attachment: any;
  existingTicketStatus: boolean = false;

  @ViewChild('dt1') dt1!: Table;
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
  getdefaultDate!: string;
  oneMonthAgo!: string;
  closeResult = '';
  // getreportdate: any;
  calenderDate! : any;
  ismsnEditable: any;
  isSoEditable: any;
  isNewTicketCard: boolean = true;
  isLinear: boolean = false;
  isHide: boolean = true;
  caseStatus: any = '';
  casevalidation: boolean = false;
  finalvalidation: boolean = false;
  oowTicketCommunicationlogNotes: any;
  oowTicketDetail: any;

  //image properties
  imageSrc: any = [];
  imageFiles: any = [];
  fileName:any=[];
  uploadArr: any[] = [];
  imageData: any;
  imageTarget: any = [];
  isErrorMessage: boolean = false;
  errorMessage: string='';

  status = [
    { name: "Select", value: "", id: 1 },
    { name: "Generate Quotation", value: "Pending ", id: 2 },
    { name: "Case Rejected", value: "Case Rejected ", id: 3 },
    { name: "Closed", value: "Closed", id: 4 }
  ];
  searchterms = {
    answerId: this.status[1].id
  };

  today: any = new Date();
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }
  constructor(private modalService: NgbModal,
    private ciscoInboxService: CiscoInboxService,
    private fb: UntypedFormBuilder,
    private translateService: TranslateService,
  ) { }

  getTranslation(key: string) {
    return this.translateService.instant(key);
  }
  ngOnInit(): void {
    this.oneMonthAgo = moment().subtract(2, 'months').format('YYYY-MM-DD');
    this.getstartdate = this.oneMonthAgo;
    this.getdefaultDate = (formatDate(this.getstartdate, 'yyyy/MM/dd', 'en') + '-' + formatDate(this.getenddate, 'yyyy/MM/dd', 'en'));
    this.getTableData();

    this.ciscoForm = this.fb.group({
      comments: ['', [Validators.required, Validators.maxLength(500)]],
      emailid: ['', [Validators.required, Validators.pattern('^[a-zA-Z0-9.-_]{1,}@[a-zA-Z.-]{2,}[.]{1}[a-zA-Z]{2,}')]]
    })
  }

  ngDoCheck(): void {
    this.getLanguage();
  }

  getLanguage() {
   let language = localStorage.getItem('selectedLanguage') || 'en';
   this.translateService.use(language);
  }
  

  getTableData() {
    this.isLoading = true;
    this.tabledata = [];
    const dataSet = {
      "fromDate": this.getstartdate,
      "toDate": this.getenddate,
      "status": this.ticketstatus ? this.ticketstatus : '',
      "soNumber": this.sono ? this.sono : 'NA',
      "ticketNumber": this.ticket ? this.ticket : 'NA',
      "requestedBy": "cisco_agent",
      "city": sessionStorage.getItem('city') ?? 'NA',
      "country": sessionStorage.getItem('country') ?? 'NA',
      "region": sessionStorage.getItem('region') ?? 'NA',
      "timeZone": sessionStorage.getItem('timezone')
    };
    this.ciscoInboxService.getCiscoInboxTable(dataSet).subscribe((res: any) => {
      this.isLoading = false;
      this.tabledata = res['output'];
    })
  }
  showModalDialog(content: any) {    
    this.modalService.open(content, {
      ariaLabelledBy: 'modal-basic-title',
      windowClass: 'modalPopUpRight',
      size: 'sm',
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
      this.calenderDate = '';
    }
  }
  applyFilterGlobal($event: any) {
    this.dt1.filterGlobal(($event.target as HTMLInputElement).value.trim(), 'contains');
  }
  applyfilter($event: any, status: string) {
    this.dt1.filter(($event.target as HTMLInputElement).value.trim(), status, 'contains')
  }
  sofocusFunction() {
    this.ismsnEditable = true;
    this.msnid = '';

  }
  msnfocusFunction() {
    this.isSoEditable = true;
    this.newsoid = '';
  }
  focusOutFunction() {
    this.ismsnEditable = false;
    this.isSoEditable = false;
  }
  createNewTicket(element: any) {    
    this.isNewTicketCard = false;
    this.isHide = true;
    this.isCaseSearchSuccessfull = false;
    this.newsoid = '';
    this.msnid = '';
    setTimeout(() => {
      element.scrollIntoView({ behavior: "smooth" });
    }, 500)
  }

  filterSearch() {
    this.modalService.dismissAll();
    this.isNewTicketCard = true;
    this.isHide = true;
    this.getTableData();
  }

  resetFilter() {
    this.sono = '';
    this.ticket = '';
    this.ticketstatus = '';
    this.getstartdate = moment().subtract(2, 'months').format('YYYY-MM-DD');
    this.getenddate = formatDate(new Date(), 'yyyy-MM-dd', 'en');
    this.calenderDate = '';
    this.filterSearch();
  }

  searchSOCase() {
    if ((!this.newsoid && !this.msnid)) {
      Swal.fire({
        title: this.translateService.instant('Warning'),
        icon: 'warning',
        text: this.translateService.instant('Please select atleast one Filter'),
        confirmButtonColor: '#1D9BF0',
      })
    } else {
    
      this.loadSoDetailsNew();
    }
  }

  loadSoDetailsNew() {
    this.NewTicketSoDetails = [];
    this.isErrorMessage = false;
    this.imageFiles=[];
    this.imageTarget=[];
    this.imageSrc=[];
    this.uploadArr=[];
    this.imageData=[]; 
    this.isCaseSearchSuccessfull = true;
    this.isLoading = true;
    let dataSet = {};
    this.ciscoForm.reset();
    this.ciscoForm.patchValue({
      emailid: '',
      comments: ''
    });
    this.caseParts = [{}];
    this.partsSearch = [];
    if (this.newsoid != "" && this.msnid == "") {
      dataSet = {
        "searchReqtype": "SOSearch",
        "claimNumber": this.newsoid,
        "serialNumber": "NA",
        "region": sessionStorage.getItem('region'),
        "city": sessionStorage.getItem('city'),
        "vendorId": "4",
        "lob": "NA",
        "systemType": "MTSA",
        "countryId": sessionStorage.getItem('country'),
        "engineerUserName": "cisco_agent"
      };
    } else if (this.newsoid == "" && this.msnid != "") {
      dataSet = {
        "searchReqtype": "MSNSearch",
        "claimNumber": "NA",
        "serialNumber": this.msnid,
        "region": sessionStorage.getItem('region'),
        "city": sessionStorage.getItem('city'),
        "vendorId": "4",
        "lob": "NA",
        "systemType": "MTSA",
        "countryId": sessionStorage.getItem('country'),
        "engineerUserName": "cisco_agent"
      };
    }
    this.ciscoInboxService.getCiscoCaseSearch(dataSet).subscribe((data: any) => {
      this.isLoading = false;
      if (data.status != false) {
        this.isCaseSearchSuccessfull = true;
        let soDetails = data.output.oowPolariseDetails.polariseSOProdResponse[0];
        this.NewTicketSoDetails.push({
          "customerName": soDetails.customerFullName,
          "customerAddress": soDetails.endCustomerAddrees,
          "phone": soDetails.endCustomerPhone,
          "email": soDetails.endCustomerEmail,
          "serialNo": soDetails.machineSerialNumber,
          "soNumber": soDetails.soNumber,       
          "model": soDetails.l4ProductSubSeries,
          "machineType": soDetails.machineType4Digital
        });

        if (soDetails.callStatus === 'Closed') {
          Swal.fire({
            title: this.translateService.instant('Warning'),
            icon: 'warning',
            text: this.translateService.instant('Your given WO number or MSN number is closed in MTSA. So you cannot able proceed further.'),
            confirmButtonColor: '#1D9BF0',
          });
        }
      } else {
        Swal.fire({
          title: this.translateService.instant('Error'),
          icon: 'error',
          text: data.message
        })
      }
    })
  }

  toggleDisplay(data: any,viewElement: any) {
    this.isHide = false;
    this.isNewTicketCard = true;
    this.isLoading = true;
    setTimeout(() => {
      viewElement.scrollIntoView({ behavior: "smooth" });
    }, 500)
    this.existingTicketStatus = data.ticket_status;
    this.oowTicketCommunicationlogNotes = '';
    if (data.ticket_status === "Pending") {
      this.existingTicketStatus = true;
    } else {
      this.existingTicketStatus = false;
    }
    let obj = {
      soNumber: data.soNumber,
      ticketNumber: data.ticketNumber,
      timeZone: sessionStorage.getItem('timezone'),
      requestedBy: "cisco_agent"
    };
    this.ciscoInboxService.ciscoDetailPage(obj).subscribe((data: any) => {
      this.isLoading = false;
      if (data.status != false) {
        this.oowTicketDetail = data.output;
        this.oowTicketCommunicationlogNotes = data.output.ciscoCommunication[0].logNotes;
      }
    })
  }

  caseChanged(event: any) {
    if (event.target.value.length != 0) {
      this.casevalidation = false;
    }
    else {
      this.casevalidation = true;
    }
  }

  caseCommentChanged(event: any) {
    if (event.target.value.length != 0) {
      this.finalvalidation = false;
    }
    else {
      this.finalvalidation = true;
    }
  }

  allPartDetailData() {
    if (this.caseStatus !== '' && this.oowTicketCommunicationlogNotes !== '') {
      this.isLoading = true;
      this.finalvalidation = false;
      this.casevalidation = false;

      let dataSet = {
        "ticketNumber": this.oowTicketDetail.oowTicketDetails.oowTicketNumber,
        "requestedBy": "cisco_user",
        "actionStatus": this.caseStatus,
        "comments": this.oowTicketCommunicationlogNotes ? this.oowTicketCommunicationlogNotes : 'NA'
      };

      this.ciscoInboxService.agentTicketAction(dataSet).subscribe((data: any) => {
        this.isLoading = false;
        if (data.status != false) {
          Swal.fire({
            title: this.translateService.instant('Success'),
            icon: 'success',
            text: data.message
          })
          this.isHide = true;
          this.getTableData();
        } else {
          Swal.fire({
            title: this.translateService.instant('Warning'),
            icon: 'warning',
            text: data.message
          })
        }
      })
    }
    else if (this.caseStatus === '') {
      this.casevalidation = true;
    } else if (this.oowTicketCommunicationlogNotes === '') {
      this.finalvalidation = true;
    } else if (this.caseStatus === '' && this.oowTicketCommunicationlogNotes === '') {
      this.finalvalidation = true;
      this.casevalidation = true;
    }
  }

  partAdded() {
    if (this.caseParts.length < 5) {
      this.caseParts.push({});
    } else {
      Swal.fire({
        title: this.translateService.instant('Error'),
        icon: 'error',
        text: this.translateService.instant('You can only add upto 5 parts!')
      })
    }
  }

  removePart(index: number) {
    if (this.caseParts.length > 1) {
      this.caseParts.splice(index, 1);
      this.partsSearch.splice(index, 1);
    }
  }

  searchPart(index: number) {
    let arr = this.partsSearch.filter(res => res === this.partsSearch[index]);
    if (this.partsSearch.length === 0 || this.partsSearch[index] === '') {
      Swal.fire({
        title: this.translateService.instant('Warning'),
        icon: 'warning',
        text: this.translateService.instant('Part Number should not be empty')
      })
    } else if (arr.length === 1) {
      this.isLoading = true;
      let data = {
        "serialNo": this.NewTicketSoDetails[0].serialNo,
        "partId": this.partsSearch[index]
      };
      this.ciscoInboxService.checkCiscoParts(data).subscribe((res: any) => {
        this.isLoading = false;
        if (res.status != false) {
          let partDetails = res.output;
          this.caseParts[index] = {
            "partNumber": partDetails.partNumber,
            "partType": partDetails.partType,
            "oowPrice": partDetails.priceAfterDiscount,
            "currency": partDetails.currency,
            "partStatus": partDetails.partStatus,
          }
        } else {
          this.caseParts[index] = {};
          Swal.fire({
            title: this.translateService.instant('Warning'),
            icon: 'warning',
            text: res.message
          })
        }
      })
    } else {
      this.removePart(index);
      Swal.fire({
        title: this.translateService.instant('Success'),
        icon: 'success',
        text: this.translateService.instant('Part number already searched')
      });
    }
  }

  onChangeStatus(event: any) {
    this.searchterms.answerId = event;
  }

  onSubmit() {
    let partMissing = false;
    this.caseParts.forEach(res => {
      if (res.partNumber) {
        // arrCount++;
      } else {
        partMissing = true;
      }
    })
    if (partMissing) {
      Swal.fire({
        title: this.translateService.instant('Warning'),
        icon: 'warning',
        text: this.translateService.instant('Part Number is not searched as per the provide selection')
      })
    } else {
      this.isLoading = true;
      let dataSet = {
        "userRequestType": "RaiseRequest",
        "oowTicketNumber": this.ticketNumber ? this.ticketNumber : 'NA',
        "soNumber": this.newsoid ? this.newsoid : this.NewTicketSoDetails[0].soNumber,
        "caseStatus": this.searchterms.answerId,
        "machineSerialNo": this.NewTicketSoDetails[0].serialNo,
        "requestedBy": "cisco_agent",
        "region": sessionStorage.getItem('region'),
        "city": sessionStorage.getItem('city'),
        "country": sessionStorage.getItem('country'),
        "filePath": "1637154582733",
        "partNumber": this.partsSearch.join(","),
        "attachments": this.attachment ? this.attachment : 'NA',
        "comments": this.ciscoForm.value.comments,
        "customerEmailId": this.ciscoForm.value.emailid,
        "wrongPartNumber": "NA"
      };

      this.ciscoInboxService.saveCiscoTicket(dataSet).subscribe((data: any) => {
        if (data.status != false) {
          // setTimeout(() => {
          //   this.isLoading = false;
          // }, 2000);
          Swal.fire({
            title: this.translateService.instant('Success'),
            icon: 'success',
            html: "<p>Please <a href='" + data.output.quotationFile + "' target='_blank'>Click Here </a>to get Generated Quotation</p><p>" + data.message + "</p>"
          });
          this.isNewTicketCard = true;
          this.isHide = true;
          // this.isLoading = true;
          this.getTableData();
        } else {
          this.isLoading = false;
          Swal.fire({
            title: this.translateService.instant('Warning'),
            icon: 'warning',
            text: data.message
          })
        }
      })
    }
  }

  selectFiles(event: any): void {
    this.errorMessage = '';
    const allowFiles = ['jpg', 'jpeg', 'png', 'pdf'];
    this.imageFiles = event.target.files;
    if (this.imageSrc.length <= 6) {
      if (this.imageFiles && this.imageFiles[0]) {
        const numberOfFiles = this.imageFiles.length;
        for (let i = 0; i < numberOfFiles; i++) {
          if (!allowFiles.includes(event.target.files[i].name.split('.')[1].toLowerCase())) {
            this.isErrorMessage = true;
            this.errorMessage = event.target.files[i].name +' ' + this.translateService.instant('file is allow only jpg, jpeg, png, pdf');
          } else if ((Math.round(this.imageFiles[i].size / 1024)) > 2048) {
            this.isErrorMessage = true;
            this.errorMessage = this.translateService.instant("File size should not be greater than 2MB");
          }
          else if (this.errorMessage === '') {
            let obj = this.uploadArr.find(res => res.name === this.imageFiles[i].name);
            if (!obj || !obj.name)
            // indexOf(this.imageFiles[i]) === -1)
            {
              this.uploadArr.push(this.imageFiles[i]);
              const reader = new FileReader();
              reader.onload = (e: any) => {
                this.imageSrc.push({ url: event.target.result, name: this.imageFiles[i].name, size: this.imageFiles[i].size });
              };
              reader.readAsDataURL(this.imageFiles[i]);
            }
          }
        }
      }
    } else if (this.imageSrc.length > 6) {
      Swal.fire({
        title: this.translateService.instant('Warning'),
        icon: 'warning',
        text: this.translateService.instant('Should not allow more than 6 files')
      })
    }
  }

  uploadFile() {
    if (this.imageFiles.length == 0) {
      this.isErrorMessage = true;
      this.errorMessage = this.translateService.instant('Please Select atleast One File');
      return;
    }
    this.isLoading = true;
    let formData = new FormData();
    for (var i = 0; i < this.uploadArr.length; i++) {
      formData.append("file", this.uploadArr[i]);
    }
    formData.append('soNumber', this.NewTicketSoDetails[0].soNumber);
    formData.append('countryId', sessionStorage.getItem('country')!);
    this.ciscoInboxService.fileUpload(formData).subscribe((data: any) => {
      this.isLoading = false;
      if (data.status) {
        Swal.fire({
          title: this.translateService.instant('Success'),
          icon: 'success',
          text: data.message
        });

        this.imageTarget = [...this.imageTarget, ...this.imageSrc];
        this.imageSrc = [];
        this.attachment = data.output.attachmentId;
        this.ticketNumber = data.output.ticketNumber;
      }
    })
  }
  
  removeeng(i: number, name: string) {
    Swal.fire({
      title: this.translateService.instant("Are you sure?"),
      text: this.translateService.instant("Once deleted, you will not be able to recover this user record!"),
      icon: 'warning',
      showConfirmButton: true,
      showCancelButton: true
    }).then((willDelete) => {
      if (willDelete.value) {
        let vsearch = {
          "soNumber": this.newsoid ? this.newsoid : this.NewTicketSoDetails[0].soNumber,
          "ticketNo": this.ticketNumber,
          "attachmentId": this.attachment,
          "fileKey": name
        };
        this.ciscoInboxService.fileDelete(vsearch).subscribe((data: any) => {
          this.isLoading = false;
          if (data.status) {
            this.removeImgTarget(i);
            Swal.fire({
              title: this.translateService.instant('Success'),
              icon: 'success',
              text: data.message
            });
          }
        })
      }
    });
  }

  removeImgTarget(i: number){
    this.imageTarget.splice(i, 1);
    this.uploadArr.splice(i, 1);
  }

  formatBytes(bytes: number, decimals = undefined) {
    if (bytes === 0) {
      return '0 Bytes';
    }
    const k = 1024;
    const dm = decimals! <= 0 ? 0 : decimals || 2;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  deleteFile(i:number){
    this.imageSrc.splice(i, 1);
    this.uploadArr.splice(i, 1);    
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