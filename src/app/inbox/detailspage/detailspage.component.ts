import { Component, ElementRef, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PrimeNGConfig } from 'primeng/api';
import swal from 'sweetalert2';
import { MatAccordion } from '@angular/material/expansion';
import { InboxService } from '../service/inbox.service'
import { Inbox } from 'src/app/core/constants/messages'
import { ToasterService } from 'src/app/core';
import { Observable } from 'rxjs';
import { resolve } from 'dns';
import { tz } from 'moment-timezone';
import * as moment from 'moment';
import { timeEnd } from 'console';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-detailspage',
  templateUrl: './detailspage.component.html',
  styleUrls: ['./detailspage.component.scss']
})

export class DetailspageComponent implements OnInit {
  approverEmail: string | null = sessionStorage.getItem('email');
  userName: string | null = sessionStorage.getItem('userName');
  role: string | null = sessionStorage.getItem('role');
  region: string | null = sessionStorage.getItem('region');
  timeZone: string | null = sessionStorage.getItem('timezone');
  tab: string | null = sessionStorage.getItem('activeTab');
  soNumber: string | null = sessionStorage.getItem('SoNo');
  ticketNumber: string | null = sessionStorage.getItem('ticketNumber');
  flowType: string | null = sessionStorage.getItem('flowType');

  details: any;
  partdata: any = [];
  category: any = [];
  historydata: any = [];
  categorydata: any = [];
  @Output() onBackEvent = new EventEmitter<boolean>();
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  isDetailPage: boolean = false;

  customerInfo = [{ id: 'customerName', label: 'Customer Name', value: '' },
  { id: 'customerContact', label: 'Contact Number', value: '' },
  { id: 'customerEmail', label: 'Email', value: '' }];

  machineInfo = [{ id: 'serialNo', label: 'Serial No#', value: '' },
  { id: 'machineType', label: 'Machine Type', value: '' },
  { id: 'modelName', label: 'Model Name', value: '' }];

  vendorrInfo = [{ id: 'vendorName', label: 'Vendor Name', value: '' },
  { id: 'vendorId', label: 'Vendor ID', value: '' },
  { id: 'vendorType', label: 'Vendor Type', value: '' },
  { id: 'vendorCountryName', label: 'Country', value: '' }];
  caseItems: Array<string> = ['Approved', 'Rejected', 'Need Clarification'];

  labels: any = Inbox.LABEL;
  approve: any;
  attachements: any;
  file: any = [];
  filename: any = '';
  errorMessage: any;
  isErrorMessage: boolean = false;
  comments: any = '';
  attachementId: any;
  filekey: any;
  caseStatus: any = 'Approved';
  isLoading: boolean = false;
  errorFile: boolean = false;
  historydataoutput: any;
  historypartsdata: any = [];
  historyparts: any = [];
  finalvalidation: boolean = false;
  caseFlag: boolean = false;
  isHide: boolean = false;
  error: any = '';
  ticketcommunicationid: any;
  fileerror: boolean = false;
  showindex: any;
  showindex1: any;
  showhisindex: any;
  categoryResponse: any = [];
  ticketcat: any;
  image: any = [];
  imageURL: any = [];
  hisimage: any = [];
  hisimageURL: any = [];
  tickethistorycat: any;
  hisvideo: any;
  detailvideo: any;
  imageTarget: any = [];
  fileSize: boolean = false;
  attachementFolderID: any;
  expand: boolean = false;
  expandhis: boolean = false;
  expandhist: boolean = false;
  deletedFile: any;
  imageSrc: any = [];
  imageFiles: any = [];
  uploadArr: any[] = [];
  // fileList: File[] = [];
  // listOfFiles: any[] = [];

  allExpandState: boolean = true;
  isRegion: boolean = false;

  communicationsIdArray: any[] = [];
  histcommunicationsIdArray: any[] = [];

  logsArray: any[] = [];
  histLogsArray: any[] = [];
  imageURLArray: any[] = [];
  histimageURLArray: any[] = [];
  timeZoneOffset = new Date().getTimezoneOffset();
  logsCount : number = 0;
  histLogsCount : number = 0;


  @ViewChild(MatAccordion) accordion!: MatAccordion;

  constructor(
    public route: ActivatedRoute,
    private primengConfig: PrimeNGConfig,
    private inboxService: InboxService,
    public router: Router,
    private toasterService: ToasterService,
    private translateService: TranslateService
  ) { }

  ngOnInit(): void {
    this.primengConfig.ripple = true;
    if ((this.role == "parts team") || (this.role == "RTV") || (this.role == "fsadmin") || (this.region == "ANZ") || (this.region == "CAP") || (this.region == "India") || (this.region == "AP")) {
      this.caseItems = this.caseItems.filter(item => item !== "Need Clarification");
    }
    if (this.region === "ANZ" || this.region === "CAP" || this.region === "India" || this.region === "AP") this.isRegion = true;
    this.approveHistory();
    this.history();    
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
  
  getTimeZone(time:string){
    const guess = tz.guess(true);    
    const zone = tz.zone(guess);     
    const timeabbr=zone!.abbr(new Date(time).getTime())
    return timeabbr
  }

  backToInboxFromEMEADetails(refreshGrid: boolean):void {
    this.onBackEvent.emit(refreshGrid);
  }

  openEmeaHistoryDetails(i: any) {
    if (this.showindex1 == i) {
      this.showindex1 = -1;
      this.expandhist = false;
    }
    else {
      this.showindex1 = i;
      this.expandhist = true;
    }
  }

  async approveHistory() {
    this.isLoading = true;
    let dataset = {
      flowType: this.flowType,
      soNumber: this.soNumber,
      ticketNumber: this.ticketNumber,
      timeZone: this.timeZone
    }
    this.inboxService.inboxDetails(dataset).subscribe(async (res: any) => {
      if (res && res['status']) {
        this.details = res['output'] ? res['output']['soAndTicketInformation'] : {};
        this.partdata = res['output'] ? res['output']['partData'] : [];
        this.category = res['output'] ? res['output']['categoryResponse'] : [];
        this.attachements = res['output'] ? res['output']['communicationData'] : []; 
        await this.getDynamicImageURL(this.attachements);
        this.customerInfo.forEach((data, index) => {
          this.customerInfo[index].value = this.details[this.customerInfo[index]['id']] ? this.details[this.customerInfo[index]['id']] : 'NA'
        });
        this.machineInfo.forEach((data, index) => {
          this.machineInfo[index].value = this.details[this.machineInfo[index]['id']] ? this.details[this.machineInfo[index]['id']] : 'NA'
        });
        this.vendorrInfo.forEach((data, index) => {
          this.vendorrInfo[index].value = this.details[this.vendorrInfo[index]['id']] ? this.details[this.vendorrInfo[index]['id']] : 'NA'
        })
        this.approve = res['output'];
        this.isLoading = false;

        this.partdata.map((i: any) => {
          this.attachements.forEach((itm: any) => {
            if (i.ticketCommunicationId === itm?.ticketCommunicationId) {
              i.requestDateTime = itm.requestDateTime;
              i.engineerComments = itm.engineerComments;
              i.serviceDeliveryType = itm.serviceDeliveryType;
              i.lscCode = itm.lscCode;
              i.approverComments = itm.approverComments;
              i.requestDateTime = itm.requestDateTime;
              i.approverActionDateTime = itm.approverActionDateTime;
              i.caseStatus = itm.caseStatus;
              i.attachements = itm.attachments;
            }
          });
        });
        this.ticketcommunicationid = this.approve.communicationData.ticketCommunicationId
        this.categoryResponse = this.approve.categoryResponse;
        this.attachementFolderID = this.approve.communicationData[0]?.attachementFolderId;

        if(this.attachements.length > 0 && this.attachements[0] != undefined){
          this.communicationsIdArray = this.attachements?.map((item: any) => item?.ticketCommunicationId).sort((a:any, b:any) => b - a);  // getting list of communicationIDs
          // this.ticketcat = this.attachements.find((item: any) => item?.ticketCreationDateTime != null)?.ticketCommunicationId;    // getting primary communication ID
          this.ticketcat = this.communicationsIdArray[this.communicationsIdArray.length - 1]
        }else {
          this.partdata.length > 0 ? this.communicationsIdArray = this.partdata?.map((item: any) => item?.ticketCommunicationId) : 
          this.category.length > 0 ? this.communicationsIdArray = this.category?.map((item: any) => item?.ticketCoomunicationId) : '';
        }
        this.ticketcat ? '': this.ticketcat = this.communicationsIdArray[this.communicationsIdArray.length - 1];
        this.detailvideo = this.attachements.find((item: any) => item?.ticketCommunicationId == this.ticketcat)?.videoFile;
        this.logsCount = this.attachements.length -1;        
        this.attachements.forEach(async (item: any) => {
          item['partData'] = this.partdata.filter((part:any) => part.ticketCommunicationId === item.ticketCommunicationId);
          item['categoryData'] = this.category.filter((categ:any) => categ.ticketCoomunicationId === item.ticketCommunicationId);
          item.requestDateTime ? item['requestDateTime'] = item.requestDateTime + ' ( '+ this.getTimeZone(item.requestDateTime) + ' )': '';
          item.approverActionDateTime ? item['approverActionDateTime'] = item.approverActionDateTime + ' ( '+ this.getTimeZone(item.approverActionDateTime) +' )' : '';
          if (item.approverActionDateTime !== null && item.approverActionDateTime !== "") {
            this.logsCount++;
          }
        });
        this.attachements.sort((a:any, b:any) => b.ticketCommunicationId - a.ticketCommunicationId);
      } else {
        this.toasterService.showToast(res['message'], 'error');
        this.backToInboxFromEMEADetails(false);
      }  
    })
  }

  uploadFile() {
    if (this.imageSrc.length == 0) {
      this.isErrorMessage = true;
      this.errorMessage = this.translateService.instant('Please select atleast one file');
      return;
    }
    this.isLoading = true;
    const formData = new FormData();
    for (var i = 0; i < this.uploadArr.length; i++) {
      formData.append("file", this.uploadArr[i]);
    }
    formData.append('attachmentId', this.attachementFolderID)
    formData.append('caseType', this.details.caseType)
    this.inboxService.uploadFile(formData).subscribe((res: any) => {
      this.isLoading = false;
      if (res && res['status']) {
        this.toasterService.showToast(res['message'], 'success');
        this.imageTarget = this.imageSrc;
        this.imageSrc = [];
        this.attachementId = res['output'].attachmentId;
        this.filekey = res['output'].fileKey;

      } else {
        this.toasterService.showToast(res['message'], 'error');
      }
    }, error => {
      this.isLoading = false;
      this.toasterService.showToast(error['message'] ? error['message'] : this.translateService.instant('Something went wrong, please try again'), 'error');
    })
  }

  history() {
    this.isLoading = true;
    let dataset = {
      flowType: this.flowType,
      soNo: this.soNumber,
      timeZone: this.timeZone,
      ticketNumber: this.ticketNumber,
    };
    this.inboxService?.inboxHistory(dataset)?.subscribe(async (res: any) => {
      if (res && res['output']) {
        this.historydata = res['output'] ? res['output']['historyData'] : [];
        this.categorydata = res['output'] ? res['output']['checkListData'] : [];
        for (const obj of this.historydata) {
          if (obj.communicationHistory && Array.isArray(obj.communicationHistory)) {
          await this.getDynamicImageURL(obj.communicationHistory);
          this.histLogsCount = obj.communicationHistory.length - 1;          
            for (const communication of obj?.communicationHistory) {
              if (communication.approverActionDateTime !== null && communication.approverActionDateTime !== "") {
                this.histLogsCount++;
              }
              if (communication.ticketCommunicationId) {
                this.histcommunicationsIdArray.push(communication.ticketCommunicationId);
              }
              if (communication.ticketCommunicationId == this.tickethistorycat) {
                this.hisvideo = communication.videoFile;
              }
            }
          }
        }
        if (this.histcommunicationsIdArray.length == 0) {
          this.histcommunicationsIdArray = [...new Set(this.categorydata.map((item: any) => item.ticketCoomunicationId))]
        }
        this.histcommunicationsIdArray.sort((a:any,b:any) => b-a);
        this.tickethistorycat = this.histcommunicationsIdArray[this.histcommunicationsIdArray.length -1];
        if (!this.tickethistorycat) {
          this.tickethistorycat = this.historydata[0].historyParts?.map((item: any) => item?.ticketCommunicationId)[0];
        }
        this.tickethistorycat ? '' : this.tickethistorycat = this.histcommunicationsIdArray[0];
        for (const obj of this.historydata) {
          if (obj.communicationHistory && Array.isArray(obj.communicationHistory)) {
              obj.communicationHistory.forEach(async (item: any) => {
                item['partData'] = obj.historyParts.filter((part:any) => part.ticketCommunicationId === item.ticketCommunicationId);
                item['categoryData'] = this.categorydata.filter((categ:any) => categ.ticketCommunicationId === item.ticketCommunicationId);
                item['partData'] = this.partdata.filter((part:any) => part.ticketCommunicationId === item.ticketCommunicationId);
                item['categoryData'] = this.category.filter((categ:any) => categ.ticketCommunicationId === item.ticketCommunicationId);
               item.requestDateTime? item['requestDateTime']= item.requestDateTime + ' ('+ this.getTimeZone(item.requestDateTime) + ')': '';
              item.approverActionDateTime?item['approverActionDateTime']= item.approverActionDateTime + ' ('+ this.getTimeZone(item.approverActionDateTime) +')' : '';
              });
              obj.communicationHistory.sort((a:any, b:any) => b.ticketCommunicationId - a.ticketCommunicationId);
          }
        }
      } else {
        this.historydataoutput = [];
      }
      this.isLoading = false;
    })
  }

  case(item: string) {
    this.caseStatus = item;
    this.caseStatus == 'Approved' && this.region === 'MEA' ? this.caseFlag = true : this.caseFlag = false;
    this.finalvalidation = false;
  }

  finalres(event: any) {
    if (event.target.value.length == 0) {
      this.finalvalidation = true;
    }
    else {
      this.finalvalidation = false;
    }
  }

  save() {
    if ((!this.caseFlag && (this.comments.trim()).length > 0) || this.caseStatus == 'Approved') {
      this.finalvalidation = false;
      this.isLoading = true;
      let dataset = {
        approverComment: this.comments.trim(),
        approverEmail: this.approverEmail,
        approverFileKey: this.filekey ? this.filekey : 'NA',
        approverUserName: this.userName,
        caseStatus: this.caseStatus,
        caseType: this.details.caseType,
        ccComments: "NA",
        engineerUserName: this.details.createdBy,
        machineSerialNumber: this.details?.machineSerialNumber,
        soNumber: this.soNumber,
        ticketNumber: this.ticketNumber,

      };
      this.inboxService.saveComments(dataset).subscribe((res: any) => {
        this.isLoading = false;
        if (res['status']) {
          this.toasterService.showToast(res['message'], 'success');
          this.backToInboxFromEMEADetails(true);
        } else {
          this.toasterService.showToast(res['message'], 'error');
          this.backToInboxFromEMEADetails(true);
        }
      })
    } else if (!this.caseFlag && (this.comments.trim()).length < 1) {
      this.finalvalidation = true;
    }
  }

  getDynamicImageURL(attachments: Array<any>): Promise<any> {
    return Promise.all(
      attachments.map(async (item: any) => {
        let Url: any = [];
        let img = item.attachments;
        if (img !== '' && img !== 'NA' && img !== null) {
          let image = img.split(',');
          await image.forEach(async (itm: any) => {
            let url = await this.getImgAsync(itm);
            Url.push(url);
          });
          item.attachments = Url;
          return item;
        } else {
          return item;
        }
      })
    )
  }

  async getImgAsync(url: any) {
    return new Promise((resolve: any) => {
      if (this.checkForURL(url)) {
        resolve(url);
      }
      else {
        this.inboxService.getImg(url).subscribe((base64Data: string) => {
          if (base64Data) {
            let generatedImage = `data:image/jpeg;base64,${base64Data}`;
            resolve(generatedImage);
          }
        });
      }
    })
  }

  cancel() {
    this.showhisindex = -1;
  }

  openFileInput() {
    this.fileInput.nativeElement.click();
  }

  selectFiles(event: any): void {
    this.errorMessage = '';
    const allowFiles = ['pdf', 'ppt', 'pptx'];
    this.imageFiles = event.target.files;
    if (this.imageSrc.length <= 3) {
      if (this.imageFiles && this.imageFiles[0]) {
        const numberOfFiles = this.imageFiles.length;
        for (let i = 0; i < numberOfFiles; i++) {
          if (!allowFiles.includes(event.target.files[i].name.split('.')[1].toLowerCase())) {
            this.isErrorMessage = true;
            this.errorMessage = event.target.files[i].name + '  '+ this.translateService.instant('only pdf, ppt files are allowed.');
          } else if ((Math.round(this.imageFiles[i].size / 1024)) > 2048) {
            this.isErrorMessage = true;
            this.errorMessage = this.translateService.instant("File size should not be greater than 2MB");
          }
          else if (this.errorMessage === '') {
            this.uploadArr.push(this.imageFiles[i]);
            const reader = new FileReader();
            reader.onload = (e: any) => {
              this.imageSrc.push({ url: event.target.result, name: this.imageFiles[i].name, size: this.imageFiles[i].size });
            };
            reader.readAsDataURL(this.imageFiles[i]);
          }
        }
      }
    } else if (this.imageSrc.length > 3) {
      swal.fire({
        icon: 'warning',
        text: this.translateService.instant("Should not allow more than 3 files"),
        allowOutsideClick: false,
        allowEscapeKey: false,
      })
    }
  }

  removeFile(i: number) {
    const file: any = [];
    Array.from(this.uploadArr).filter(
      (item: any, index) => {
        if (index != i) {
          file.push(item);
        }
      })
    this.uploadArr = file;
  }

  deleteFile(i: number) {
    this.imageSrc.splice(i, 1);
    this.uploadArr.splice(i, 1);
  }

  removeImgTarget(i: number) {
    this.imageTarget.splice(i, 1);
  }

  removeeng(i: number, name: string) {
    swal.fire({
      title: this.translateService.instant("Are you sure?"),
      text: this.translateService.instant("Once deleted, you will not be able to recover this user record!"),
      icon: 'warning',
      showConfirmButton: true,
      showCancelButton: true
    }).then(async (willDelete) => {
      if (willDelete.value) {
        this.isLoading = true;
        let vsearch = {
          attachmentId: this.attachementId,
          caseType: this.details.caseType,
          fileKey: this.filekey
        };
        this.inboxService.deleteFile(vsearch).subscribe((res: any) => {
          this.isLoading = false;
          if (res['status']) {
            this.removeImgTarget(i);
            this.toasterService.showToast(res['message'], 'success');
          } else {
            this.toasterService.showToast(res['message'], 'error');
          }
        })
      }
    });
  }
  
  checkForURL(url: string) {
    let regex = /^https?:\/\/.*\/.*\.(png|gif|webp|jpeg|jpg)\??.*$/gmi
    return (url.match(regex)) ? true : false;
  }

  getImageUrlList(imagesUrl: string){
    return imagesUrl ?   imagesUrl.split(',') : [];
  }
}