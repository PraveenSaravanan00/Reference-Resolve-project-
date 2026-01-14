import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { InboxService } from 'src/app/_services/inbox.service';
import { MatAccordion } from '@angular/material/expansion';
import swal from 'sweetalert2';
import { tz } from 'moment-timezone';
import * as moment from 'moment';
import { timeEnd } from 'console';
import { TranslateService } from '@ngx-translate/core';


@Component({
  selector: 'app-report-details',
  templateUrl: './report-details.component.html',
  styleUrls: ['./report-details.component.scss']
})
export class ReportDetailsComponent {
  isLoading: boolean = false;
  isDetailPage: boolean = false;
  soNumber: string | null = sessionStorage.getItem('SoNo');  
  flowType: string | null = sessionStorage.getItem('flowType');  
  ticketNumber: string | null = sessionStorage.getItem('ticketNumber');
  region: string | null = sessionStorage.getItem('region');
  timeZone: string | null = sessionStorage.getItem('timezone');
  approve: any;
  @ViewChild(MatAccordion) accordion!: MatAccordion;

  customerInfo = [{ id: 'customerName', label: 'Customer Name', value: '' },
  { id: 'customerContact', label: 'Contact Number', value: '' },
  { id: 'customerEmail', label: 'Email', value: '' }];

  
  machineInfo = [{ id: 'serialNo', label: 'Serial No#', value: ''},
  { id: 'machineType', label: 'Machine Type', value: '' },
  { id: 'modelName', label: 'Model Name', value: ''}];
  
  vendorrInfo = [{ id: 'vendorName', label: 'Vendor Name', value: '' },
  { id: 'vendorId', label: 'Vendor ID', value: '' },
  { id: 'vendorType', label: 'Vendor Type', value: '' },
  { id: 'vendorCountryName', label: 'Country', value: '' },
  { id: 'engineerFullName', label: 'FSE Name', value: '' },
];
  details: any;
  historydataoutput: any;
  historydata: any = [];
  categorydata: any = [];
  category:any= [];
  partdata:any= [];
  ticketcat:any;
  soAndTicketInformation:any=[];
  displayModal: boolean = false;
  showhisindex!: number;
  expandhis: boolean = false;
  serialNum!: string;
  customerName!: string;
  vendorId!: string;
  machineType!: string;
  customerContact!: string;
  vendorName!: string;
  modelName!: string;
  customerEmail!: string;
  commData!: string;
  hisimage: any = [];
  hisimageURL: any = [];
  tickethistorycat: any;
  hisvideo: any;
  displayCustom!: boolean;
  activeIndex: number = 0;
  ticketNo!: string;
  isRegion :boolean = false;
  imageURL: any = [];
  image: any = [];
  attachements:any;
  attachementFolderID:any;
  detailvideo: any;
  expand: boolean = false;
  showindex:any;
  logsArray:any=[];
  communicationsIdArray:any=[];
  histcommunicationsIdArray: any[] = [];
  histLogsArray: any[] = [];
  histimageURLArray: any[] = [];
  commdata:any
  histLogsCount : number = 0;
  fseFeedBackAboutLenovoImages: any[] = [];
  fseFeedBackAboutLenovoVideos: any;
  fseFeedBackAboutCustomerImages: any[] = [];
  fseFeedBackAboutCustomerVideos: any;
  aboutLenovo: any[] = [];
  aboutCustomer: any[] = [];
  responsiveOptions:any[] = [
    {
        breakpoint: '1024px',
        numVisible: 5
    },
    {
        breakpoint: '768px',
        numVisible: 3
    },
    {
        breakpoint: '560px',
        numVisible: 1
    }
];

  constructor(private inboxService: InboxService,
    public router: Router,
    private translateService: TranslateService) { }

  ngOnInit(){
    if (this.region === "ANZ" || this.region === "CAP" || this.region === "India" || this.region === "AP") this.isRegion = true;
    this.detailsList();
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

  backToInboxFromEMEADetails() {
    this.router.navigate(['/home/report/report-tab'])
  }
  async detailsList() {
    this.isLoading = true;
    let dataset = {
      "flowType": this.flowType,
      "soNumber": this.soNumber,
      "timeZone":  sessionStorage.getItem('timezone'),
      "ticketNumber": this.ticketNumber
    };
    var historyurl = '' + this.inboxService.endPoint + '/ResolveAp/detailsPage';
    (await this.inboxService.postApi(historyurl, dataset)).subscribe(data => {
      if (data.status) {
        this.approve = data['output'];
        this.attachements= data.output.communicationData
        this.category = data.output.categoryResponse
        this.partdata = data.output.partData
        this.details = data.output.soAndTicketInformation;
        this.soNumber = this.details.soNumber;
        this.soAndTicketInformation= data.output.soAndTicketInformation
        this.customerInfo.forEach((data, index) => {
          this.customerInfo[index].value = this.details[this.customerInfo[index]['id']] ? this.details[this.customerInfo[index]['id']] : 'NA'
        });
        this.machineInfo.forEach((data, index) => {
          this.machineInfo[index].value = this.details[this.machineInfo[index]['id']] ? this.details[this.machineInfo[index]['id']] : 'NA'
        });
        this.vendorrInfo.forEach((data, index) => {
          this.vendorrInfo[index].value = this.details[this.vendorrInfo[index]['id']] ? this.details[this.vendorrInfo[index]['id']] : 'NA'
        });

        this.fseFeedBackAboutLenovoImages = data['output']?.fseFeedBackAboutLenovoImages ?  data['output'].fseFeedBackAboutLenovoImages.split(',') : [];
        this.fseFeedBackAboutLenovoVideos = data['output']?.fseFeedBackAboutLenovoVideos;
        this.fseFeedBackAboutCustomerImages = data['output']?.fseFeedBackAboutCustomerImages ?  data['output'].fseFeedBackAboutCustomerImages.split(',') : [];
        this.fseFeedBackAboutCustomerVideos = data['output']?.fseFeedBackAboutCustomerVideos;
        this.aboutLenovo = data['output']?.aboutLenovo ?  data['output'].aboutLenovo: [];
        this.aboutCustomer = data['output']?.aboutCustomer ?  data['output'].aboutCustomer : [];
      
      }
      else {
        swal.fire({
          text: data.message,
          icon: 'error',
          confirmButtonColor: '#1D9BF0',
          confirmButtonText: this.translateService.instant('Ok'),
          allowOutsideClick: false,
          allowEscapeKey: false,
        }).then((result) => {
          /* Read more about isConfirmed, isDenied below */
          if (result.isConfirmed) {
            this.router.navigate(['/home/report-tab'])
          }
        })
      }
    this.isLoading = false;
    })
  }

  getTimeZone(time:string){
    const guess = tz.guess(true);    
    const zone = tz.zone(guess);     
    const timeabbr=zone!.abbr(new Date(time).getTime())
    return timeabbr
  }

  async history() {
    this.isLoading = true;
    let ticket = sessionStorage.getItem('ticketNumber');
    let flow = sessionStorage.getItem('flowType');
    let sono = sessionStorage.getItem('SoNo')
    let timeZone = sessionStorage.getItem('timezone')
    var historyurl = '' + this.inboxService.endPoint + '/ResolveAp/history';
    let dataset = {
       "flowType": flow,
       "soNo": sono,
       "timeZone": timeZone,
       "ticketNumber": ticket

    };
    (await this.inboxService.postApi(historyurl, dataset)).subscribe(async res => {
      if (res && res['output']) {
        this.historydata = res['output'] ? res['output']['historyData'] : [];   
        this.categorydata = res['output'] ? res['output']['checkListData'] : [];
        
        for (const obj of this.historydata) {
          if (obj.communicationHistory && Array.isArray(obj.communicationHistory)) {
          this.histLogsCount = obj.communicationHistory.length - 1;        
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
        if (!this.tickethistorycat) {
          this.tickethistorycat = this.historydata[0].historyParts?.map((item: any) => item?.ticketCommunicationId)[0];
        }
        this.tickethistorycat ? '' : this.tickethistorycat = this.histcommunicationsIdArray[0];
        this.tickethistorycat = this.histcommunicationsIdArray[this.histcommunicationsIdArray.length -1];

        for (const obj of this.historydata) {
          if (obj.communicationHistory && Array.isArray(obj.communicationHistory)) {
              obj.communicationHistory.forEach(async (item: any) => {
                item['partData'] = obj.historyParts.filter((part:any) => part.ticketCommunicationId === item.ticketCommunicationId);
                item['categoryData'] = this.categorydata.filter((categ:any) => categ.ticketCoomunicationId === item.ticketCommunicationId);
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
    });

  }

  async getDynamichistImageURL(attachements: any): Promise<string[]> {
    this.histimageURLArray = [];
    const img = attachements;
    if (img !== '' && img !== 'NA' && img !== null) {
      const imagesArray = img?.split(',');
      if(imagesArray && imagesArray.length > 0){
        for (const itm of imagesArray) {
          await this.getHistImgDynamically(itm);
        }
      }      
    }
    return this.histimageURLArray;
  }

  async getHistImgDynamically(url?: any): Promise<any> {
    if (this.checkForURL(url)) {
      this.histimageURLArray.push(url);
    } else {
      const base64Data = await this.inboxService.getImg(url).toPromise() as string;
      if (base64Data) {
        const generatedImage = `data:image/jpeg;base64,${base64Data}`;
        this.histimageURLArray.push(generatedImage);
      }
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

  getHistImageURL(ticketCommunicationhisId: any) {
    this.hisimage = [];
    this.hisimageURL = [];
    this.historydata.forEach((element: any) => {
      let comm = element.communicationHistory;
      comm?.forEach((x: any) => {
        if (ticketCommunicationhisId === x.ticketCommunicationId) {
          let img = x.attachments;
          if (img !== '' && img !== 'NA' && img !== null) {
            this.hisimage = img.split(',');
            this.hisimage.forEach((itm: any) => {
              this.getImgHis(itm);              
            });
          }
          this.hisvideo = x.videoFile;
        }
      });
    });
  }

  openEmeaHistoryDetails(ticketNumber: any) {
    this.displayModal = true;
    this.ticketNo = ticketNumber
    this.detailsList();
 }

 

 historydisplay(n: any, ticketCommunicationhisId: any){
  this.hisimage = [];
  this.hisimageURL = [];
  this.tickethistorycat = ticketCommunicationhisId;
  this.historydata.forEach((element: any) => {
    let comm = element.communicationHistory;
    comm.forEach((x: any) => {
      if (ticketCommunicationhisId === x.ticketCommunicationId) {
        let img = x.attachments;
        if(img !== '' && img !== 'NA' && img !== null){
          this.hisimage = img.split(',');
          this.hisimage.forEach((itm: any) => {
      this.getImgHis(itm);
      });
    }
        this.hisvideo = x.videoFile;
      }
    });
  });

  if (this.showhisindex == n) {
    this.showhisindex = -1;
    this.expandhis = false;
  }
  else {
    this.showhisindex = n;
    this.expandhis = true;
  }
}

getImgHis (url?: any) {
	if(this.checkForURL(url)) this.hisimageURL.push(url);
	else {
	    this.inboxService.getImg(url).subscribe((base64Data: string) => {
		  	if(base64Data) {
		      	let generatedImage = `data:image/jpeg;base64,${base64Data}`;
		      	this.hisimageURL.push(generatedImage);
		    }
	    });
	}
  }
  
  checkForURL(url: string){
    let regex = /^https?:\/\/.*\/.*\.(png|gif|webp|jpeg|jpg)\??.*$/gmi
    return (url.match(regex)) ? true : false;
  }

  back(){
    this.router.navigate(['/home/report/report-tab']);
  }

  cancel() {
    this.showhisindex = -1;
  }

  getImg (url?: any) {
    if(this.checkForURL(url)) this.imageURL.push(url);
    else {
        this.inboxService.getImg(url).subscribe((base64Data: string) => {
          if(base64Data) {
              let generatedImage = `data:image/jpeg;base64,${base64Data}`;
              this.imageURL.push(generatedImage);
          }
        });
    }
  }

  display(m: any, ticketCommunicationId: any) {
    this.image = [];
    this.imageURL = [];
    this.ticketcat = ticketCommunicationId;
    this.attachements.forEach((element: any) => {
      this.attachementFolderID = element.attachementFolderId
      if (ticketCommunicationId === element.ticketCommunicationId) {
        let img = element.attachments;
        if(img !== '' && img !== 'NA' && img !== null){
        this.image = img.split(',');
	        this.image.forEach((itm:any) => {
				this.getImg(itm);
			});
		}
        this.detailvideo = element.videoFile;        
      }
    });
    if (this.showindex == m) {
      this.showindex = -1;
      this.expand = false;
    }
    else {
      this.showindex = m;
      this.expand = true;
    }
  }

  imageClick(index: number) {
    this.activeIndex = index;
    this.displayCustom = true;
  }

  getImageUrlList(imagesUrl: string){
    return imagesUrl ?   imagesUrl.split(',') : [];
  }

}