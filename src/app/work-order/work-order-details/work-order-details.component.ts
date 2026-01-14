import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectorRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/core';
import { WorkOrderService } from '../service';
import { forkJoin, Subscription } from 'rxjs';
import { MatAccordion } from '@angular/material/expansion';
import { Common } from 'src/app/core/constants/messages';
import { statusCode } from 'src/app/core/constants/constants';
import * as FileSaver from 'file-saver';
import { TranslateService } from '@ngx-translate/core';
declare var kakao: any;

@Component({
  selector: 'work-order-details',
  templateUrl: './work-order-details.component.html',
  styleUrls: ['./work-order-details.component.scss']
})
export class WorkOrderDetailsComponent implements OnInit {
  @Output() onBackEvent = new EventEmitter();
  @Input() selectedRowData: any
  protected subscriptions: Subscription[] = [];
  userName: string | null = sessionStorage.getItem('userName');
  timeZone: string | null = sessionStorage.getItem('timezone');
  isLoading: boolean = false;
  isDetailPage: boolean = false;
  doaInfo: boolean = true;
  selecetedWoItem!: any;
  woDialog!: boolean;
  woItem: any = {};
  commonMessages: any = Common;
  statusCode: any = statusCode;
  mapsURL = `https://www.google.com/maps/embed/v1/place?key=AIzaSyAyRpCZjh2mR43qci840tVkYZc_9wiMPhY&q=`;

  @ViewChild(MatAccordion) accordion!: MatAccordion;

  historyDetails: any[] = [];
  fseJobDetails!: any;
  msnValue: any = false;
  msnImage: any[] = [];
  macIdImage: any[] = [];
  esdImage: any[] = [];
  esdBandDetect = false;
  msnValidationResult = false;
  esdValue: any = false;
  preCheckListImages: any[] = [];
  preCheckListGoodPartImages: any[] = [];
  postCheckListImages: any[] = [];
  preCheckListVideos: any;
  postCheckListVideos: any;
  fseFeedBackAboutLenovoImages: any[] = [];
  fseFeedBackAboutLenovoVideos: any;
  fseFeedBackAboutCustomerImages: any[] = [];
  fseFeedBackAboutCustomerVideos: any;
  notes: any[] = []
  aboutLenovo: any[] = [];
  aboutCustomer: any[] = [];
  checkoutLatitude: any;
  checkoutLongitude: any;
  isClosedTab: boolean = false;

  productsCols = [
    { field: 'lineOrder', header: 'Line Order', width: '10%' },
    { field: 'itemLine', header: 'Item Line', width: '6%' },
    { field: 'commodityId', header: 'Commodity ID', width: '10%' },
    { field: 'commodityGroupName', header: 'Commodity Group Name', width: '10%' },
    { field: 'requestPart', header: 'Part Number', width: '8%' },
    { field: 'productDescription', header: 'Product Description', width: '14%' },
    { field: 'productAccountingIndicator', header: 'Accounting Indicator', width: '10%' },
    { field: 'quantity', header: 'Qty', width: '6%' },
    { field: 'productStatus', header: 'Status', width: '8%' },
    { field: 'partsModel', header: 'Part Model', width: '8%' },
    { field: 'returnIndicator', header: 'Return Indicator', width: '8%' },
    { field: 'committedDeliveryDate', header: 'Comitted Delivery Date', width: '12%' },
    { field: 'deliveryDate', header: 'Delivery Date', width: '12%' },
    { field: 'shippedPart', header: 'Shipped Part#', width: '10%' },
    { field: 'fspDispositionCode', header: 'FSP Disposition Code', width: '13%' },
    { field: 'category', header: 'DOA Category', width: '8%' },
    { field: 'subCategory', header: 'DOA Sub-Category', width: '10%' },
    { field: 'fseImages', header: 'DOA Image', width: '10%' },
    { field: 'fseVideo', header: 'DOA Video', width: '10%' },
    { field: 'notes', header: 'DOA Reason Notes', width: '10%' },
    { field: 'partTire', header: 'Part Tier', width: '10%' }
  ];
  servicesCols = [
    { field: 'serviceLineOrder', header: 'Line Order', width: '12%' },
    { field: 'sapService', header: 'SAP Services', width: '12%' },
    { field: 'productItemType', header: 'Product Item Type', width: '15%' },
    { field: 'serviceAccountingIndicator', header: 'Accounting Indicator', width: '20%' },
    { field: 'serviceDescription', header: 'Description', width: '15%' },
    { field: 'serviceStatus', header: 'Work Order Service Status', width: '20%' },
    { field: 'closingCode', header: 'Closing Code', width: '15%' }
  ]

  partTable1 = [
    // { field: 'partName', header: 'Part Name', width: '20%' },
    // { field: 'oldPartNumber', header: 'Old Part No', width: '20%' },
    { field: 'newPartNumber', header: 'New Part No', width: '25%' },
    { field: 'ppid', header: 'Defective Part Barcode', width: '25%' },
    { field: 'newBarcode', header: 'Good Part Barcode', width: '25%' },
    { field: 'validateBarcode', header: 'Barcode Validation', width: '25%' }
  ];

  partTable4 = [
    { field: 'macId', header: 'MAC ID', width: '33%' },
    { field: 'macIdImage', header: 'MAC ID Image', width: '33%' },
    { field: 'macIdResult', header: 'MAC ID Validation', width: '34%' },
  ];

  partTable2 = [
    // { field: 'category', header: 'Main Category', width: '25%' },
    // { field: 'subCategory', header: 'Sub Category', width: '25%' },
    // { field: 'diagnositicStepsRemarks', header: 'Diagnostic Steps', width: '25%' },
    // { field: 'barcodeResult', header: 'Barcode Validation', width: '25%' }
  ];

  partTable3 = [
    // { field: 'serviceDeliveryType', header: 'Service Delivery Type', width: '25%' },
    // { field: 'lscCode', header: 'LSC Code', width: '25%' },
    { field: 'engineerComments', header: 'Problem Description', width: '50%' },
    // { field: 'newBarcode', header: 'Defective Part Serial', width: '20%' }
  ];

  partInfo: any = [];
  imageURL: any[][] = [[], [], [], [], []];
  products!: any;
  services!: any[];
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
  { id: 'postalCode', label: 'Customer Postal Code', value: '' },
  { id: 'fseCustomerFeedBackRating', label: 'Customer Rating', value: '' },
  { id: 'fseCustomerFeedBackReason', label: 'Customer Feedback', value: '' }];

  machineInfo = [{ id: 'machineSerialNo', label: 'Serial No#', value: '' },
  { id: 'brand', label: 'Brand', value: '' },
  { id: 'mtm', label: 'MTM', value: '' },
  { id: 'productDescription', label: `Product Description`, value: '' },
  { id: 'machineType', label: 'Machine Type', value: '' },
  { id: 'repeatRepair', label: 'Repeat Repair', value: '' },
  { id: 'repeatCount', label: 'Repeat Frequency', value: '' },
  { id: 'premierSupport', label: 'Premier Support', value: '' },
  { id: 'pspdOffering', label: 'PSPD Offering', value: '' },
  { id: 'model', label: 'Model Name', value: '' },
  { id: 'warrantyStartDate', label: 'Warranty Start Date', value: '' },
  { id: 'warrantyEndDate', label: 'Warranty End Date', value: '' }];

  issuesInfo = [{ id: 'serviceDeliveryInstruction', label: `CEC Instruction`, value: '' },
  { id: 'appoinmentDateTime', label: 'SLA Committed Date', value: '' },
  { id: 'woType', label: 'Work Order Type', value: '' },
  { id: 'orderType', label: 'Order Type', value: '' },
  { id: 'externalReferenceNumber', label: 'External Reference Number', value: '' },
  { id: 'diagnosticResult', label: 'Lenovo Diagnostic Result', value: '' },
  { id: 'techId', label: 'Technician ID', value: '' },
  { id: 'technicianSkillLevel', label: 'Technician Skill Level', value: '' },
  { id: 'technicianCompatibilityResult', label: 'Technician Compatibility Result', value: '' },
  { id: 'fseProficiency', label: 'Minimum Technician Skill Required', value: '' },
  { id: 'actualServiceType', label: 'Actual Service Type', value: '' },
  { id: 'actualServiceLevel', label: 'Actual Service Level', value: '' },
  { id: 'priority', label: 'WO Priority', value: '' },
  { id: 'accidentialDamageProtection', label: 'Accidential Damage Protection', value: '' },
  { id: 'vendorSAPId', label: 'Labor Vendor SAP ID', value: '' },
  { id: 'woCreatedDate', label: 'WO created date', value: '' },
  { id: 'program', label: 'Program', value: '' },
  { id: 'msdStatusLabel', label: 'Work order status', value: '' },
  { id: 'previousHistory', label: `Product's Previous Repair History`, value: '' },
  { id: 'esdBandDetect', label: 'ESD Validation', value: '' },
  { id: 'caseNumber', label: 'Case Number', value: '' },
  { id: 'caseTitle', label: 'Case Title', value: '' },


  { id: 'diagnosticReason', label: 'Diagnostic Reason', value: '' },
  { id: 'diagnosticNotes', label: 'Diagnostic notes', value: '' },
  { id: 'repairNotes', label: 'Repair Notes', value: '' },
  { id: 'barcodeReason', label: `Reason`, value: '' },
  { id: 'problemDescription', label: 'Problem Description', value: '' },

  ];

  preIssuesInfo = [
    { id: 'preLscCode', label: `Diagnostic QR`, value: '' },
    { id: 'preLscResult', label: `Diagnostic Code Validation`, value: '' },
    // { id: 'macId', label: `MAC ID`, value: '' },
    // { id: 'macIdImage', label: `MAC ID Image`, value: '' },
    { id: 'preBiosVersion', label: `BIOS Version`, value: '' },
    { id: 'preMacAddress', label: `Wired Mac Address​`, value: '' },
    { id: 'preLscResultMessage', label: `Diagnostic Result`, value: '' },
  ];

  postIssuesInfo = [
    { id: 'postRepairDiagCodeQR', label: `Diagnostic QR`, value: '' },
    { id: 'lscCodeResult', label: `Diagnostic Code Validation`, value: '' },
    { id: 'biosVersion', label: `BIOS Version`, value: '' },
    { id: 'macAddress', label: `Wired Mac Address​`, value: '' },
    { id: 'lscResultMessage', label: `Diagnostic Result`, value: '' },
  ];

  fseInfo = [{ id: 'fseName', label: 'Full Name', value: '' },
  { id: 'techId', label: 'Tech Id', value: '' },
  { id: 'fseContact', label: 'Contact Number', value: '' },
  { id: 'fseEmail', label: 'Email', value: '' },
  { id: 'fseProficiency', label: 'Role', value: '' },
  { id: 'fseRating', label: 'FSE Rating', value: '' },
  { id: 'fseClosedCount', label: 'Work Order Count', value: '' },
  { id: 'serviceProviderName', label: 'Service Provider Name', value: '' },
  { id: 'fseCity', label: 'City', value: '' },
  { id: 'fseCountryId', label: 'Country', value: '' },
  { id: 'fseLeapId', label: 'Leap ID', value: '' }
  ];

  keyDatesInfo = [{ id: 'originalCommittedOnsiteDate', label: 'Original Committed Onsite Date', value: '' },
  { id: 'actualCommittedOnsiteDate', label: 'Actual Committed Onsite Date', value: '' },
  { id: 'technicianAssignedDate', label: 'Technician Assigned Date', value: '' },
  { id: 'committedDeliveryDate', label: 'Committed Delivery Date', value: '' },
  { id: 'customerDeferDate', label: 'Customer Defer Date', value: '' },
  { id: 'completionDate', label: 'Completion Date', value: '' },
  { id: 'cancellationDate', label: 'Cancellation Date', value: '' },
  { id: 'releaseDateAndTime', label: 'Release Date', value: '' }
  ];


  constructor(
    private router: Router,
    private workOrderService: WorkOrderService,
    private commonService: CommonService,
    private changeDetector: ChangeDetectorRef,
    private translateService: TranslateService) {
  }



  ngOnInit(): void {
    this.scrollToTop();
    this.selecetedWoItem = this.commonService.getData('workorderDetails');
    console.log("this.selecetedWoItem", this.selecetedWoItem);

    console.log("this.selecetedWoItem?.searchReqtype", this.selecetedWoItem?.searchReqtype);
    this.selecetedWoItem?.searchReqtype === 'Closed' ? this.isClosedTab = true : this.isClosedTab = false;

    if (this.selecetedWoItem?.searchReqtype) { this.getDialogData(this.selecetedWoItem); }
    else {
      this.router.navigate(['home/work-order/new']);
      this.commonService.setData('workorderDetails', {});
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
    const historyDataSet = {
      fseId: value.fseId ? value.fseId : 'NA',
      searchRequestType: value.searchReqtype,
      soId: value.soId ? value.soId : 'NA',
      soNumber: value.soNumber ? value.soNumber : 'NA',
      userName: this.userName,
      timeZone: this.timeZone
    };
    const fseDataSet = {
      fseId: value.fseId ? value.fseId : 'NA',
      soNumber: value.soNumber ? value.soNumber : 'NA',
      searchRequestType: value.searchReqtype,
      soId: value.soId ? value.soId : 'NA',
      userName: this.userName,
      timeZone: this.timeZone
    };
    forkJoin([
      this.workOrderService.getWorkOrderHistory(historyDataSet),
      this.workOrderService.getFseJobDetails(fseDataSet)
    ]).subscribe(async (res: any) => {
      this.historyDetails = res[0]['output'] ? res[0]['output'] : [];
      this.fseJobDetails = res[1]['output'] ? res[1]['output'] : [];
      this.products = res[1]['output']['fseProduct'] ? res[1]['output']['fseProduct'] : [];
      this.services = res[1]['output']['fseService'] ? res[1]['output']['fseService'] : [];
      let partData = res[1]['output']['partData'] ? res[1]['output']['partData'] : [];
      let communicationData = res[1]['output']['communicationData'] ? res[1]['output']['communicationData'] : [];
      let categoryResponse = res[1]['output']['categoryResponse'] ? res[1]['output']['categoryResponse'] : [];
      this.msnImage = res[1]['output']?.msnImage ? res[1]['output'].msnImage.split(',') : []
      this.preCheckListVideos = res[1]['output']?.preCheckListVideos;
      this.postCheckListVideos = res[1]['output']?.postCheckListVideos;
      this.checkoutLongitude = res[1]['output']?.checkoutLongitude;
      this.checkoutLatitude = res[1]['output']?.checkoutLatitude;
      if (res[1]['output']?.countryId && res[1]['output']?.countryId === 'KR') {
        this.mapsURL = '';
        setTimeout(() => {
          this.initializeMap(this.checkoutLatitude, this.checkoutLongitude);
        }, 3000);
      } else {
        this.mapsURL = `${this.mapsURL}${this.checkoutLatitude},${this.checkoutLongitude}`;
      }

      this.macIdImage = res[1]['output']?.macIdImage ? res[1]['output'].macIdImage.split(',') : [];
      this.esdImage = res[1]['output']?.edsImage ? res[1]['output'].edsImage.split(',') : [];
      this.esdBandDetect = res[1]['output']?.esdBandDetect || null;
      this.msnValidationResult = res[1]['output']?.msnValidationResult || null;
      this.esdValue = res[1]['output']?.esdValue;
      this.msnValue = res[1]['output']?.msnValue;
      this.preCheckListGoodPartImages = res[1]['output']?.preCheckListGoodPartImages ? res[1]['output'].preCheckListGoodPartImages.split(',') : [];
      this.preCheckListImages = res[1]['output']?.preCheckListImages ? res[1]['output'].preCheckListImages.split(',') : [];
      this.postCheckListImages = res[1]['output']?.postCheckListImages ? res[1]['output'].postCheckListImages.split(',') : [];
      this.fseFeedBackAboutLenovoImages = res[1]['output']?.fseFeedBackAboutLenovoImages ? res[1]['output'].fseFeedBackAboutLenovoImages.split(',') : [];
      this.fseFeedBackAboutLenovoVideos = res[1]['output']?.fseFeedBackAboutLenovoVideos;
      this.fseFeedBackAboutCustomerImages = res[1]['output']?.fseFeedBackAboutCustomerImages ? res[1]['output'].fseFeedBackAboutCustomerImages.split(',') : [];
      this.fseFeedBackAboutCustomerVideos = res[1]['output']?.fseFeedBackAboutCustomerVideos;
      this.aboutLenovo = res[1]['output']?.aboutLenovo ? res[1]['output'].aboutLenovo : [];
      this.aboutCustomer = res[1]['output']?.aboutCustomer ? res[1]['output'].aboutCustomer : [];
      this.notes = res[1]['output']?.notes;
      partData.map((i: any) => {
        communicationData.forEach((itm: any) => {
          if (i.ticketCommunicationId === itm?.ticketCommunicationId) {
            i.requestDateTime = itm.requestDateTime;
            i.engineerComments = itm.engineerComments;
            i.serviceDeliveryType = itm.serviceDeliveryType;
            i.lscCode = itm.lscCode;
            i.approverComments = itm.approverComments;
            i.requestDateTime = itm.requestDateTime;
            i.approverActionDateTime = itm.approverActionDateTime;
            i.caseStatus = itm.caseStatus;
          }
        });
      });
      for (let part of partData) {
        this.partInfo.push({
          partData: partData.filter((res: any) => res.ticketCommunicationId === part.ticketCommunicationId),
          communicationData: communicationData.filter((res: any) => res.ticketCommunicationId === part.ticketCommunicationId),
          categoryResponse: categoryResponse.filter((res: any) => res.ticketCommunicationId === part.ticketCommunicationId),
          productsResponse: this.products.filter((res: any) => res.requestPart === part.newPartNumber)
        })
      }

      this.setFseDetails();
      this.getPartImages();
      this.products = await this.mapDOAImages(this.products);
      this.isLoading = false;
      this.changeDetector.detectChanges();
    })
  }

  mapDOAImages(doaDatas: Array<any>): Promise<any> {
    return Promise.all(
      doaDatas.map(async (doaData: any) => {
        let DOAUrl: any = [];
        let img = doaData.fseImages;
        if (img !== '' && img !== 'NA' && img !== null) {
          let image = img.split(',');
          await image.forEach(async (itm: any) => {
            let url = await this.getDOAImgAsync(itm);
            DOAUrl.push(url);
          });
          doaData.fseImages = DOAUrl;
          return doaData;
        } else {
          return doaData;
        }
      })
    )
  }

  async getDOAImgAsync(url: any) {
    return new Promise((resolve: any) => {
      if (this.checkForURL(url)) {
        resolve(url);
      }
      else {
        this.workOrderService.getImg(url).subscribe((base64Data: string) => {
          if (base64Data) {
            let generatedImage = `data:image/jpeg;base64,${base64Data}`;
            resolve(generatedImage);
          }
        });
      }
    })
  }

  getPartImages() {
    this.partInfo.map((part: any, index: any) => {
      let img = part.communicationData[0].attachments;
      if (img !== '' && img !== 'NA' && img !== null) {
        let image = img.split(',');
        image.forEach((itm: any) => {
          this.getImg(itm, index);
        });
        return { ...part }
      }
    });
  }

  getImg(url: any, index: any) {
    if (this.checkForURL(url)) {
      this.imageURL[index] = [...this.imageURL[index], url]
    }
    else {
      this.workOrderService.getImg(url).subscribe((base64Data: string) => {
        if (base64Data) {
          let generatedImage = `data:image/jpeg;base64,${base64Data}`;
          this.imageURL[index] = [...this.imageURL[index], generatedImage]
        }
      });
    }
  }

  checkForURL(url: string) {
    let regex = /^https?:\/\/.*\/.*\.(png|gif|webp|jpeg|jpg)\??.*$/gmi
    return (url.match(regex)) ? true : false;
  }

  setFseDetails() {
    this.customerInfo.forEach((data, index) => {
      if (this.customerInfo[index].id === 'fseCustomerFeedBackRating') {
        this.customerInfo[index].value = this.fseJobDetails['fseCustomerFeedBackRating'] ? this.fseJobDetails['fseCustomerFeedBackRating'] : 'NA'
      } else if (this.customerInfo[index].id === 'fseCustomerFeedBackReason') {
        this.customerInfo[index].value = this.fseJobDetails['fseCustomerFeedBackReason'] ? this.fseJobDetails['fseCustomerFeedBackReason'] : 'NA'
      } else {
        this.customerInfo[index].value = this.fseJobDetails[this.customerInfo[index]['id']] ? this.fseJobDetails[this.customerInfo[index]['id']] : 'NA'
      }
    })
    this.machineInfo.forEach((data, index) => {
      this.machineInfo[index].value = this.fseJobDetails[this.machineInfo[index]['id']] ? this.fseJobDetails[this.machineInfo[index]['id']] : 'NA'
    })
    this.issuesInfo.forEach((data, index) => {
      this.issuesInfo[index].value = this.fseJobDetails[this.issuesInfo[index]['id']] ? this.fseJobDetails[this.issuesInfo[index]['id']] : (this.issuesInfo[index]['id'] == 'esdBandDetect' ? this.fseJobDetails[this.issuesInfo[index]['id']] : 'NA');

      console.log("this.issuesInfo", this.issuesInfo);

    })
    this.preIssuesInfo.forEach((data, index) => {
      this.preIssuesInfo[index].value = this.fseJobDetails[this.preIssuesInfo[index]['id']] ? this.fseJobDetails[this.preIssuesInfo[index]['id']] : 'NA'
    })
    this.postIssuesInfo.forEach((data, index) => {
      this.postIssuesInfo[index].value = this.fseJobDetails[this.postIssuesInfo[index]['id']] ? this.fseJobDetails[this.postIssuesInfo[index]['id']] : 'NA'
    })
    this.fseInfo.forEach((data, index) => {
      this.fseInfo[index].value = this.fseJobDetails[this.fseInfo[index]['id']] ? this.fseJobDetails[this.fseInfo[index]['id']] : 'NA'
    })
    this.keyDatesInfo.forEach((data, index) => {
      this.keyDatesInfo[index].value = this.fseJobDetails[this.keyDatesInfo[index]['id']] ? this.fseJobDetails[this.keyDatesInfo[index]['id']] : 'NA'
    })
  }

  showReason(history: any): string {
    return history.reason!.trim().toUpperCase() == "OTHERS" ? history.reasonOthers : history.reason
  }

  back(type: string) {
    this.onBackEvent.emit();
    // if(type === 'Rejected') this.router.navigate(['home/work-order/rejected']);
    // else if(type === 'Assigned') this.router.navigate(['home/work-order/assigned']);
    // else if(type === 'Closed') this.router.navigate(['home/work-order/closed']);
    // else this.router.navigate(['home/work-order/new']);
    // this.commonService.setData('workorderDetails', {filterDates: this.selecetedWoItem.filterDates, searchReqtype: this.selecetedWoItem.searchReqtype});
  }

  onClickServiceReport() {
    this.isLoading = true;
    const subscription = this.workOrderService.getServiceReport(this.selectedRowData).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        const url = res.status && res.output ? res.output : "";
        FileSaver.saveAs(url, 'serviceReport.pdf');
      },
      error: () => { this.isLoading = false; }
    })
    this.subscriptions.push(subscription);
  }

  likeDislikeESDorMSN(type: string, value: boolean) {
    this.isLoading = true;
    let data = {
      "workOrder": this.selecetedWoItem?.soNumber,
      "type": type,
      "value": value
    }
    const subscription = this.workOrderService.likeDislikeESDorMSN(data).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        if(type == 'esd') {
          this.esdValue = value ? 'true': 'false';
        } else {
          this.msnValue = value ? 'true': 'false';
        }
       
      },
      error: () => { 
        if(type == 'esd') {
          this.esdValue = null;
        } else {
          this.msnValue = null;
        }
        this.isLoading = false; }
    })
    this.subscriptions.push(subscription);
  }

  viewDetails(item: any) {
    this.woItem = { ...item };
    this.woDialog = true;
  }

  initializeMap(lat: any, long: any): void {
    // Create a map instance
    const mapContainer = document.getElementById('map') as HTMLElement;
    const mapOption = {
      center: new kakao.maps.LatLng(lat, long), // Seoul's coordinates
      level: 3 // Map zoom level
    };

    const map = new kakao.maps.Map(mapContainer, mapOption);

    // Define the position of the point
    const position = new kakao.maps.LatLng(lat, long);

    // Create a marker
    const marker = new kakao.maps.Marker({
      position: position
    });

    const zoomControl = new kakao.maps.ZoomControl();
    // Add zoom control to map
    map.addControl(zoomControl, kakao.maps.ControlPosition.RIGHT);

    // Add the marker to the map
    marker.setMap(map);
  }

  getNewBarcodeImages(imageString: string) {
    return imageString ? imageString.split(',') : [];
  }

  hideDialog(data: boolean) {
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
    return note['attachment'] ? note['attachment'].split(',') : [];
  }
  showAttachments(key: any) {
    if (this.notes?.length && this.notes?.filter(data => data[key] !== "").length) {
      return true;
    }
    return false;
  }

  getImageUrlList(imagesUrl: string) {
    return imagesUrl ? imagesUrl.split(',') : [];
  }

}

