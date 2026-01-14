import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { UntypedFormGroup, NgForm } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';

import { ToasterService } from '../core';
import { CheckoutService } from './service/checkout.service';
import { CheckInOutService } from '../_services/check-in-out.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-checkout-confirmation',
  templateUrl: './checkout-confirmation.component.html',
  styleUrls: ['./checkout-confirmation.component.scss']
})

export class CheckoutConfirmationComponent implements OnInit {
  @ViewChild('content', { static: true }) content: ElementRef | undefined;
  starRating = 0;
  closeResult = '';
  isSubmitted = false;
  status: any;
  findStatus: boolean = true;
  response!: string;
  isLoading: boolean = false;
  uuId!: string | null;
  fseId!: string | null;
  regionFlag!: boolean;
  profilePic!: string;
  profileName!: string;
  message!: string;
  myForm!: UntypedFormGroup;
  feedbacktext = "";
  feedbackReasons: any[]= [];
  selectedFeedbackReasons: any[]= [];
  language: any;
  traslationObject: any
  isLanguageLoading = false;

  constructor(private modalService: NgbModal,
    private route: ActivatedRoute,
    private _checkinoutService: CheckInOutService,
    private _checkoutService: CheckoutService,
    public router: Router,
    private toasterService: ToasterService,
    private translateService: TranslateService
  ) { }

  ngOnInit(): void {
    this.language = this.route.snapshot.queryParamMap.get('langCode');
    this.fseId = this.route.snapshot.paramMap.get('fseId');
    this.uuId = this.route.snapshot.paramMap.get('uuId');
    this.regionFlag = (this.route.snapshot.paramMap.get('regionFlag')==='true');
    if(this.language) {
      this.getTranslations();
    }
    this.getStatus();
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

  async getTranslations() {
    this.isLoading = true;
    this.isLanguageLoading = true;
    let apiRes = await this._checkinoutService.getTranslation(this.language);
    this.isLoading = false;
    this.isLanguageLoading = false;
    this.traslationObject = apiRes?.output || null;
    if(this.traslationObject) {
        this.traslationObject = this.replaceKeys(this.traslationObject);
    }
  }

  replaceKeys(object: any) {
    Object.keys(object).forEach(function (key) {
        let newKey = key.replace(/\s+/g, '');
        if (key !== newKey) {
            object[newKey] = object[key];
            delete object[key];
        }
    });
    return object;
  }

  getTranslationValue(key: string) {
    if(key) {
      let newKey = key.replace(/\s+/g, '');
      if(this.traslationObject && this.traslationObject[newKey]) {
        return this.traslationObject[newKey];
      }
      if(key === 'CheckOutConfirmation-Pending' || key === 'CheckOutConfirmation-Completed') {
        return 'Check In Confirmation';
      }
    }
    
    return key;
  }

  choose() {
    this.selectedFeedbackReasons = [];
    this.feedbackReasons.forEach((item:any) => {
      item.selected ? this.selectedFeedbackReasons.push(item.name) : ''
    })
  }

  showModalDialog(content: any) {
    this.modalService.open(content, {
      ariaLabelledBy: 'modal-basic-title',
      windowClass: 'modalPopUpCenter',
      size: 'md',
      centered: true,
      backdrop: false
    }).result.then((result) => {
      this.closeResult = `${this.translateService.instant('Closed with')}: ${result}`;
    }, (reason) => {
      this.closeResult = `${this.translateService.instant('Dismissed')} ${this.getDismissReason(reason)}`;
    });
  }

  // showModalDialogThankYou(thankyou) {
  //   this.modalService.open(thankyou, {
  //     ariaLabelledBy: 'modal-basic-title',
  //     windowClass: 'modalPopUpCenter',
  //     size: 'md',
  //     centered: true
  //   }).result.then((result) => {
  //     this.closeResult = `${this.translateService.instant('Closed with')}: ${result}`;
  //   }, (reason) => {
  //     this.closeResult = `${this.translateService.instant('Dismissed')} ${this.getDismissReason(reason)}`;
  //   });
  // }

  getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return this.translateService.instant(this.translateService.instant('by pressing ESC'));
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return this.translateService.instant('by clicking on a backdrop');
    } else {
      return `with: ${reason}`;
    }
  }

  fetchPhoto() {
    if (this.regionFlag) {
      this.isLoading = true;
      this.feedbackReason();
      this._checkoutService.getFsePhoto(this.fseId).subscribe((res: any) => {
        this.profileName = res['output']['fseUserName'];
        this.profilePic = res['output']['fseProfilePic'];
        this.isLoading = false;
      })
    }
  }

  feedbackReason() {
    this.isLoading = true;
    this.feedbackReasons = [];
    this._checkoutService.getFeedbackReasons().subscribe((res: any) => {
      for (const key of res['output']) {
        this.feedbackReasons.push(
          { name: key, selected: false })
      }
      this.isLoading = false;
    })
  }

  getStatus() {
    this.isLoading = true;
    let apiReq = {
      "fseId": this.fseId,
      "uuId": this.uuId
    }
    this._checkoutService.getStatusOf(apiReq).subscribe((res:any) => {
      this.findStatus = res['status'];
      if(this.findStatus && this.regionFlag) {
        this.fetchPhoto();
        this.showModalDialog(this.content);
      }
      this.message = res['message'];
      this.isLoading = false;
    })
  }

  submitReject() {
    this.modalService.dismissAll();
    this.isLoading = true;
    this.findStatus = false;
    let apiReq = {
      "rating": this.starRating,
      "status": "Reject",
      "uuId": this.uuId,
      "fseId": this.fseId,
    };
    this._checkoutService.submitRating(apiReq).subscribe((res:any) => {
      this.response = res['output'];
      this.message = res['message'];
    });
    this.isLoading = false;
  }

  submitSkip() {
    this.modalService.dismissAll();
    this.isLoading = true;
    this.findStatus = false;
    let apiReq = {
      "rating": 0,
      "status": "Accepted",
      "uuId": this.uuId,
      "fseId": this.fseId,
    };
    this._checkoutService.submitRating(apiReq).subscribe((res:any) => {
      this.response = res['output'];
      this.message = res['message'];
    });
    this.isLoading = false;
  }

  submitRating(status: any) {
    this.modalService.dismissAll();
    this.isLoading = true;
    this.findStatus = false;
    this.feedbacktext ? this.selectedFeedbackReasons.push(this.feedbacktext.trim()) : '';
    let apiReq = {
      "rating": this.starRating,
      "status": status,
      "uuId": this.uuId,
      "fseId": this.fseId,
      "feedbackreason": this.regionFlag ? this.starRating <= 3 ? this.selectedFeedbackReasons.toString() : "NA" : "NA"
    };
    if (!!apiReq.feedbackreason) {
      this._checkoutService.submitRating(apiReq).subscribe((res:any) => {
        this.response = res['output'];
        this.message = res['message'];
        this.starRating = 0;
        this.feedbacktext = "";
        this.toasterService.showToast(res['message'], 'success');
      });      
    } else {
      this.toasterService.showToast(this.translateService.instant('Please Input your Feedback'), 'error');
    }
    this.isLoading = false;
  }

  submitFeedbackForm(form: NgForm) {
    this.isSubmitted = true;
  }

  changeRating() {
    this.feedbacktext = "";
    this.selectedFeedbackReasons = [];
    this.feedbackReasons.forEach(item => {
      item.selected = false
    })
  }
}
