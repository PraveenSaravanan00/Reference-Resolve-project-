import { Component, OnInit, ViewChild } from '@angular/core';
import { UntypedFormGroup, Validators, UntypedFormBuilder, UntypedFormControl, FormArray } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';

import { Table } from 'primeng/table';
import { RplService } from './service/rpl.service'
import { Common } from 'src/app/core/constants/messages';
import { ToasterService } from 'src/app/core';
import { SortEvent } from 'primeng/api';
import * as moment from 'moment';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-rpl',
  templateUrl: './rpl.component.html',
  styleUrls: ['./rpl.component.scss']
})
export class RplComponent implements OnInit {

  role: string | null = sessionStorage.getItem('role');
  timeZone: string | null = sessionStorage.getItem('timezone');
  userName: string | null = sessionStorage.getItem('userName');
  region: string | null = sessionStorage.getItem('region');

  @ViewChild('dt1') dt1!: Table;

  rplForm: UntypedFormGroup;
  rplCategories: any[] =[];
  rplDetails: any[] = [];
  FseAttachments: any[] = [];
  rplPartLength:number | undefined;
  sonumber!:number;
  rplReportData!:any;
  machineType! : string;
  requestDateTime! : string;
  status! : string;
  isLoading: boolean = false;
  ishide:boolean = true;
  currentSelection!: any;
  commonMessages: any = Common;
  adminComment = '';
  closeResult = '';
  revertSOKey! : string;

  constructor(private formBuilder: UntypedFormBuilder,
    private rplService: RplService,
    private toasterService: ToasterService,
    private modalService: NgbModal,
    public router: Router,
    private translateService: TranslateService
  ) {
    this.rplForm = new UntypedFormGroup({
      partValue: new UntypedFormControl(),
      partCond: new UntypedFormControl(),
      discrepancyFrom: new UntypedFormControl(),
      reason: new UntypedFormControl(),
      comments: new UntypedFormControl(),
      soKey: new UntypedFormControl(),
      soNumber: new UntypedFormControl(),
      partNumber: new UntypedFormControl()
    });
  }

  ngOnInit(): void {
    this.rplForm = this.formBuilder.group({
      partValue: ['', Validators.required],
      partCond: ['', Validators.required],
      discrepancyFrom: ['', Validators.required],
      reason: ['', Validators.required],
      comments: ['', Validators.required],
      soKey: ['', Validators.required],
      soNumber: ['', Validators.required],
      partNumber: ['', Validators.required]
    });
    this.getRplCategories();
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

  getRplCategories(){
    this.rplService.getRplCategories("RPL").subscribe((res:any) => {
        this.rplCategories = res['output'];
    })
  }

  loadSoSearch(){
    this.isLoading = true;
    this.ishide = true;
    let apiReq = {
      accessRole: this.role,
      soKey: "NA",
      soNumber: this.sonumber,
      vendorId: "NA",
      timeZone: this.timeZone
    }
    this.rplService.getRplReports(apiReq).subscribe((res: any) => {
      if(res['status'] == true){
        this.rplReportData = res['output'];
        this.requestDateTime = this.rplReportData[0].caseRequestDate + " "+this.rplReportData[0].caseRequestTime;
        this.machineType = this.rplReportData[0].machineTypeFourdigital;
        this.status = this.rplReportData[0].finalCaseStatus
        this.isLoading = false;
      }else{
        this.rplReportData = res['output'];
        this.toasterService.showToast(res['message'], 'error');        
        this.isLoading = false;
      }
    })
  }

  applyFilterGlobal($event: any, stringVal: string) {
    this.dt1.filterGlobal(($event.target as HTMLInputElement).value.trim(), 'contains');
  }

  applyfilter($event: any, status: string, contains: string){
    this.dt1.filter(($event.target as HTMLInputElement).value.trim(), status, 'contains')
  }

  viewRplDetails(sonumber: number){
    this.isLoading = true;
    this.ishide = false;
    this.rplDetails=[];
    let apiReq = {
      accessRole: this.role,
      soKey: "NA",
      soNumber: sonumber,
      vendorId: "NA",
      timeZone: this.timeZone
    }
    this.rplService.getRplDetails(apiReq).subscribe((res: any) => {
      if(res['status'] == true){
        let rplcaseDetails: any[] = res['output'];
        this.rplPartLength = rplcaseDetails.length;
        for(let i=0;i<rplcaseDetails?.length;i++){
          this.rplDetails.push({
            fseBarcode:  rplcaseDetails[i].fseBarcode,
            soNumber: rplcaseDetails[i].soNumber,
            soKey: rplcaseDetails[i].soKey,
            partName:rplcaseDetails[i].partName,
            partNumber:rplcaseDetails[i].partNumber,
            aspScannedPartBarcode:rplcaseDetails[i].aspScannedPartBarcode,
            dhlScannedPartBarcode:rplcaseDetails[i].dhlScannedPartBarcode,
            aspComments:rplcaseDetails[i].aspComments,
            dhlActionedDateTime: rplcaseDetails[i].dhlActionedDateTime,
            dhlComments:rplcaseDetails[i].dhlComments,
            revertedDateTime:rplcaseDetails[i].revertedDateTime,
            adminComment:rplcaseDetails[i].adminComment,
            imagesAsp:rplcaseDetails[i].imagesAsp,
            imagesDhl:rplcaseDetails[i].imagesDhl,  
            acknowledgeRdc:rplcaseDetails[i].acknowledgeRdc,
            acknowledgeDhl:rplcaseDetails[i].acknowledgeDhl,
            partCheckRDC:rplcaseDetails[i].partCheckRDC,
            discrepancyFrom: rplcaseDetails[i].discrepancyFrom,
            partCondition: rplcaseDetails[i].partCondition,
            pilferageReason: rplcaseDetails[i].pilferageReason,
            pilferageComments: rplcaseDetails[i].pilferageComments,
            // "acknowledgeRdc":rplcaseDetails[i].acknowledgeRdc?rplcaseDetails[i].acknowledgeRdc:'NA',
            acknowledgeAsp:rplcaseDetails[i].acknowledgeAsp?rplcaseDetails[i].acknowledgeAsp:'NA',
            revertedFlag : rplcaseDetails[i].revertedFlag,
            imagesFse: rplcaseDetails[i].imagesFse
          })
        }
        this.isLoading = false;
      }else{
        this.toasterService.showToast(res['message'], 'error');
        this.isLoading = false;
      }
    });
  }
  
  onSubmit(event: any) {
    this.isLoading = true;
    let apiReq = [{
      attachement: "NA",
      barcodeStatus: "NA",
      comments: "NA",
      machineSerialNumber: "NA",
      machineTypeFourDigit: "NA",
      milkyRunStatus: "NA",
      pickUpCity: "NA",
      role: "NA",
      scannedPartBarcode: "NA",
      soCountryId: "NA",
      vendorId: "NA",
      partCheckRDC: event.target.partValue.value,
      partCondition: event.target.partCond.value,
      discrenpancyFrom: event.target.discrepancyFrom.value,
      pilferageReason: event.target.reason.value,
      pilferageComments: event.target.comments.value,
      acknowledge: "yes",
      soNumber: event.target.soNumber.value,
      soKey: event.target.soKey.value,
      partNumber: event.target.partNumber.value,
      userName: sessionStorage.getItem('userName'),
    }];    
    this.rplService.submitForm(apiReq).subscribe((res: any) => {
      if (res['status'] = "true") {
        this.toasterService.showToast(res['message'], 'success');
        window.location.reload();
      } else {
        this.toasterService.showToast(res['message'], 'error');
        this.isLoading = false;
      }
    })
  }

  getRDLCss(rdlCondition: string,id: number){
    rdlCondition= rdlCondition ? rdlCondition.toUpperCase() : 'NA';
    if(id==1){
      if(rdlCondition == "YES")
      {
        return 'active success';
      }
      else if(rdlCondition == "NO")
      {
        return 'active warning';
      }
      else{
      return 'active question-mark';
      }
    }
    else if(id == 2)
    {
      if(rdlCondition == "YES")
      {
        return 'success';
      }
      else if(rdlCondition == "NO")
      {
        return 'warning';
      }
      else{
      return 'question-mark';
      }
    }
    else if(id ==3)
    {
      if(rdlCondition == "YES")
      {
        return 'pi-check';
      }
      else if(rdlCondition == "NO")
      {
        return 'pi-exclamation-triangle';
      }
      else{
      return 'pi-question-circle';
      }
    }
  }

  onChange(data: any) {
    this.currentSelection = data.value;
  }

  openImage(value: any){
    window.open(value,'_blank')
  }

  customSort(event: SortEvent) {   
    event.data?.sort((data1, data2) => {
      if (event.field === 'caseRequestDate') {
        data1 = { ...data1, [event.field]: data1[event.field].replace('.', ':') };
        data2 = { ...data2, [event.field]: data2[event.field].replace('.', ':') };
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

  getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return this.translateService.instant('by pressing ESC');
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return this.translateService.instant('by clicking on a backdrop');
    } else {
      return `with: ${reason}`;
    }
  }

  openDialog(content:any,soKey:string){
    this.revertSOKey = soKey;
    this.modalService.open(content, {
      ariaLabelledBy: 'modal-basic-title',
      windowClass: 'modalPopUpCenter',
      size: 'md',
      scrollable: true,
      centered: true
    }).result.then((result) => {
      this.closeResult = `${this.translateService.instant('Closed with')}: ${result}`;
    }, (reason) => {
      this.closeResult = `${this.translateService.instant('Dismissed')} ${this.getDismissReason(reason)}`;
    });
  }

  submitAdminComment(){
    this.modalService.dismissAll();
    this.isLoading = true;
    let apiReq ={
      adminUserName: this.userName,
      soNumber: this.sonumber,
      comment: this.adminComment,
      soKey: this.revertSOKey
    }
    this.rplService.submitAdminComments(apiReq).subscribe((res: any) => {
      if (res['status'] = "true") {
        this.toasterService.showToast(res['message'], 'success');
        window.location.reload();
      } else {
        this.toasterService.showToast(res['message'], 'error');
        this.isLoading = true;
      }
    })
  }

  getImages(url: string) {
   return url ? url.split(',') : [];
  }
}