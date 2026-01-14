import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectorRef, ViewChild} from '@angular/core';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/core';
import { forkJoin, Subscription } from 'rxjs';
import { MatAccordion } from '@angular/material/expansion';
import { Common } from 'src/app/core/constants/messages';
import { statusCode } from 'src/app/core/constants/constants';
import * as FileSaver from 'file-saver';
import { TranslateService } from '@ngx-translate/core';
import { WorkOrderService } from 'src/app/work-order/service';
import { error } from 'console';
import { GtapService } from 'src/app/_services/gtap.service';

declare var kakao: any;

@Component({
  selector: 'app-gtap-details',
  templateUrl: './gtap-details.component.html',
  styleUrls: ['./gtap-details.component.scss']
})
export class GtapDetailsComponent {
   @Output() onBackEvent = new EventEmitter();
    @Input() selectedRowData : any
    protected subscriptions: Subscription[] = [];
    userName: string | null = sessionStorage.getItem('userName');
    timeZone: string | null = sessionStorage.getItem('timezone');
    role: string | null = sessionStorage.getItem("role");
    isLoading: boolean = false;
    isDetailPage: boolean = false;
    doaInfo: boolean = true;
    selecetedWoItem!: any;
    woDialog!: boolean ;
    woItem: any = {};
    commonMessages: any = Common;
    statusCode: any = statusCode;
    products: any[] = [];
    @ViewChild(MatAccordion) accordion!: MatAccordion;
    fseJobDetails!: any;
    attachements: any[] = [];
    showAttachment = false;
  
    customerInfo = [{ id: 'firstName', label: 'First Name', value: '' },
    { id: 'lastName', label: 'Last Name', value: '' },
    { id: 'companyName', label: 'Company Name', value: '' },
    { id: 'customerPhone', label: 'Contact Number', value: '' },
    { id: 'bussinessPartnerNumber', label: 'Business Partner Number', value: '' },
    { id: 'customerEmail', label: 'Email', value: '' },
    { id: 'houseNumber', label: 'House Number', value: '' },
    { id: 'customerAddress1', label: 'Customer Address1', value: '' },
    { id: 'customerAddress2', label: 'Customer Address2', value: '' },
    { id: 'city', label: 'Customer City', value: '' },
    { id: 'region', label: 'Customer Region', value: '' },
    { id: 'countryId', label: 'Customer Country', value: '' },
    { id: 'postalCode', label: 'Customer Postal Code', value: '' }];
  
    machineInfo = [{ id: 'machineSerialNo', label: 'Serial No#', value: ''},
    { id: 'brand', label: 'Brand', value: ''},
    { id: 'mtm', label: 'MTM', value: ''},
    { id: 'productDescription', label: `Product Description`, value: ''},
    { id: 'machineType', label: 'Machine Type', value: '' },
    { id: 'repeatRepair', label: 'Repeat Repair', value: '' },
    { id: 'repeatCount', label: 'Repeat Frequency', value: '' },
    { id: 'premierSupport', label: 'Premier Support', value: '' },
    { id:'pspdOffering', label:'PSPD Offering', value:''},
    { id: 'model', label: 'Model Name', value: ''},
    { id: 'warrantyStartDate', label: 'Warranty Start Date', value: ''},
    { id: 'warrantyEndDate', label: 'Warranty End Date', value: ''}];
  
    issuesInfo = [
    { id: 'caseNumber', label: 'Case Number', value: '' },
    { id: 'caseTitle', label: 'Case Title', value: '' },
    { id: 'barcode', label: 'Barcode', value: '' },
    { id: 'reason', label: `Reason`, value: '' },
  ];

  productsCols = [
    { field: 'workOrderLineId', header: 'Line Order', width: '10%' },
    { field: 'commodityId', header: 'Commodity ID', width: '10%' },
    { field: 'commodityGroupName', header: 'Commodity Group Name', width: '10%' },
    { field: 'requestPart', header: 'Part Number', width: '8%' },
    { field: 'quantity', header: 'Qty', width: '6%' },
    { field: 'productStatus', header: 'Status', width: '8%' },
    { field: 'barcode', header: 'Barcode', value: '' },
    { field: 'barcodeResult', header: 'Barcode Result' },
    { field: 'attachment', header: 'Attachments' },
	];
  
    constructor(
    private router: Router, 
      private gtapService: GtapService,
      private commonService: CommonService,
      private changeDetector: ChangeDetectorRef,
      private translateService: TranslateService) {
    }
  
    ngOnInit(): void {
      if(this.router.url.includes('ready') || this.router.url.includes('gtap-report')) {
        this.showAttachment = true;
      }
    this.scrollToTop();
      this.selecetedWoItem = this.commonService.getData('workorderDetails');
      if (this.selecetedWoItem?.searchReqtype) {
         this.getDialogData(this.selecetedWoItem); 
      }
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
  
    getDialogData(value: any) {
      this.isLoading = true;
      const fseDataSet = {
        soNumber: value.soNumber ? value.soNumber : 'NA',
        role: this.role,
        userName: this.userName,
        timeZone : this.timeZone
      };
        this.gtapService.gtapWODetails(fseDataSet).subscribe(async (res: any) => {
        if(res['output']) {
        this.fseJobDetails = res['output'] ? res['output'] : [];
        this.products = res['output']['fseProduct'] ? res['output']['fseProduct'] : [];
        this.products = this.products.map(data => {
          if (data.attachment !== '' && data.attachment !== 'NA' && data.attachment !== null) {
            data.attachment = data.attachment.split(',');
          } else {
            data.attachment = []
          }
          return data;
        })
        this.attachements = res['output']?.attachement ?  res['output'].attachement.split(',') : []
        this.setFseDetails();
        }      
        this.isLoading = false;
        this.changeDetector.detectChanges();
      }, () => {
        this.isLoading = false;
      })
    }

    setFseDetails() {
      this.customerInfo.forEach((data, index) => {
       this.customerInfo[index].value = this.fseJobDetails[this.customerInfo[index]['id']] ? this.fseJobDetails[this.customerInfo[index]['id']] : 'NA'
      })
      this.machineInfo.forEach((data, index) => {
        this.machineInfo[index].value = this.fseJobDetails[this.machineInfo[index]['id']] ? this.fseJobDetails[this.machineInfo[index]['id']] : 'NA'
      })
      this.issuesInfo.forEach((data, index) => {
        this.issuesInfo[index].value = this.fseJobDetails[this.issuesInfo[index]['id']] ? this.fseJobDetails[this.issuesInfo[index]['id']] : 'NA'
      })
    }
    
    back(type: string){
    this.onBackEvent.emit();
    }
    
    getNewBarcodeImages(imageString: string) {
      return imageString ? imageString.split(',') : [];
    }
    
    hideDialog(data:boolean) {
      this.woDialog = false;
      this.woItem = {};
    }
    
    scrollToTop() {
      window.scroll(0, 0);
    }
  
    getFileName(url: string) {
      url = decodeURI(url);
      let name = url.split('/').pop();
      return name?.split('?')[0];
    }
  
    getAttachmentList(note: any) {
      return note['attachment'] ?   note['attachment'].split(',') : [];
    }
    
}
