import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { CheckInOutService } from '../_services/check-in-out.service';
import { TranslateService } from '@ngx-translate/core';
@Component({
  selector: 'app-checkin-confirmation',
  templateUrl: './checkin-confirmation.component.html',
  styleUrls: ['./checkin-confirmation.component.scss']
})
export class CheckinConfirmationComponent implements OnInit {
  fseId!: string | null;
  uuId!: string | null;
  fseImage!: string;
  isLoading: boolean = false;
  isPending!: boolean;
  duplicateMessage!: string;
  submitStatus!: boolean;
  language: any;
  traslationObject: any
  isLanguageLoading = false;

  constructor(private route: ActivatedRoute,
    private _checkinoutService: CheckInOutService,
    public router: Router,
    private translateService: TranslateService) { }

  ngOnInit(): void {
    this.language = this.route.snapshot.queryParamMap.get('langCode');
    this.uuId = this.route.snapshot.paramMap.get('uuId');
    this.fseId = this.route.snapshot.paramMap.get('fseId');
    if(this.language) {
      this.getTranslations();
    }
    this.checkDuplicacy();
    console.log(this.language);
    // this.loadFseImage();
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
      if(key === 'CheckInConfirmation-Pending' || key === 'CheckInConfirmation-Completed') {
        return 'Check In Confirmation';
      }
    }
    return key;
  }


  async checkDuplicacy() {
    this.isLoading = true;
    let apiReq = {
      "fseId": this.fseId,
      "uuId": this.uuId
    }
    let apiRes = await this._checkinoutService.getStatusOf(apiReq);
    this.loadFseImage();
    this.isLoading = false;
    this.isPending = apiRes.status;
    if (!apiRes.status) {
      this.duplicateMessage = apiRes.message;
    }
  }

  async loadFseImage() {
    this.isLoading = true;
    let apiReq = {
      "fseId": this.fseId
    };
    let apiRes = await this._checkinoutService.getFseImage(apiReq);
    this.fseImage = apiRes.output;
    this.isLoading = false;
  }

  async acceptFse() {
    let apiReq = {
      "fseId": this.fseId,
      "uuId": this.uuId,
      "customerAction": "Accepted",
    };
    this.isLoading = true;
    let apiRes = await this._checkinoutService.postAction(apiReq);
    this.isLoading = false;
    this.isPending = false;
    this.duplicateMessage = apiRes.message;
    this.submitStatus = apiRes.status;
  }

  async rejectFse() {
    let apiReq = {
      "fseId": this.fseId,
      "uuId": this.uuId,
      "customerAction": "Rejected"
    };
    this.isLoading = true;
    let apiRes = await this._checkinoutService.postAction(apiReq);
    this.isLoading = false;
    this.isPending = false;
    this.duplicateMessage = apiRes.message;
    this.submitStatus = apiRes.status;
  }
}
