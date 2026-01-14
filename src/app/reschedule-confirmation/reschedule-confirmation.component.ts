import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CheckInOutService } from '../_services/check-in-out.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-reschedule-confirmation',
  templateUrl: './reschedule-confirmation.component.html',
  styleUrls: ['./reschedule-confirmation.component.scss']
})
export class RescheduleConfirmationComponent implements OnInit {
  fseId!: string | null;
  uuId!: string | null;
  isLoading: boolean = false;
  fseDetails: any;
  oldDate!: string;
  newDate!: string;
  woNum!: string;
  fseName!: string;
  findStatus!: boolean;
  message!: string;
  newTime!: string;
  oldTime!: string;
  language: any;
  traslationObject: any

  constructor(private route: ActivatedRoute,
    private _checkinoutService: CheckInOutService,
    public router: Router, private translateService: TranslateService) { }


  ngOnInit(): void {
    this.language = this.route.snapshot.queryParamMap.get('langCode');
    this.uuId = this.route.snapshot.paramMap.get('uuId');
    this.fseId = this.route.snapshot.paramMap.get('fseId');
    var timezone_offset_min: any = new Date().getTimezoneOffset(),
      offset_hrs: any = Math.floor(Math.abs(timezone_offset_min / 60)),
      offset_min: any = Math.abs(timezone_offset_min % 60);
    let timezone_standard: any;
    if (offset_hrs < 10)
      offset_hrs = '0' + offset_hrs;
    if (offset_min < 10)
      offset_min = '0' + offset_min;
    if (timezone_offset_min < 0)
      timezone_standard = '+' + offset_hrs + ':' + offset_min;
    else if (timezone_offset_min > 0)
      timezone_standard = '-' + offset_hrs + ':' + offset_min;
    if(timezone_standard) {
      sessionStorage.setItem('timezone', timezone_standard);
    } else {
      sessionStorage.setItem('timezone', '+00:00');
    }
    if(this.language) {
      this.getTranslations();
    }
    this.loadDetails();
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
    let apiRes = await this._checkinoutService.getTranslation(this.language);
    this.isLoading = false;
    this.traslationObject = apiRes?.output || null;
    if(this.traslationObject) {
        this.traslationObject = this.replaceKeys(this.traslationObject);
        console.log(this.traslationObject);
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
        return this.replaceDynamicValues(this.traslationObject[newKey]);
      }
      if(key === 'RescheduleConfirmation-Pending' || key === 'RescheduleConfirmation-Completed') {
        return 'Reschedule Confirmation';
      }
    }
    
    return this.replaceDynamicValues(key);
  }

  replaceDynamicValues(key: string) {
    if(!key) {
      return key
    }
    key = key.replace('#{WONUMBER}', this.woNum);
    key = key.replace('#{WO}', this.woNum);
    key = key.replace('#{Date & Time}', this.newDate);
    key = key.replace("#{Engineer's name}", this.fseName);
    return key;
  }

  async loadDetails() {
    this.getStatus()
    this.isLoading = true;
    let apiReq = {
      fseId: this.fseId,
      uuId: this.uuId,
      timeZone: sessionStorage.getItem('timezone')
    };
    let apiRes = await this._checkinoutService.getDetails(apiReq);
    if (!apiRes.status) {
      this.findStatus = apiRes.status;
      this.message = apiRes.message;
    }
    this.fseDetails = apiRes.output;
    this.oldDate = this.fseDetails.requestedDate;
    this.newDate = this.fseDetails.rescheduledDate;
    this.newTime = this.fseDetails.rescheduleTime;
    this.oldTime = this.fseDetails.requestedTime;
    this.woNum = this.fseDetails.woNumber;
    this.fseName = this.fseDetails.fseName;
    this.isLoading = false;
  }

  async getStatus() {
    this.isLoading = true;
    let apiReq = {
      "fseId": this.fseId,
      "uuId": this.uuId
    }
    let apiRes = await this._checkinoutService.getStatusOf(apiReq)
    this.findStatus = apiRes.status;
    this.message = apiRes.message;
    this.isLoading = false;
  }

  async submit(type: string) {
    this.message = '';
    this.findStatus = false
    let apiReq = {
      fseId: this.fseId,
      uuId: this.uuId,
      customerAction: type
    };
    this.isLoading = true;
    let apiRes = await this._checkinoutService.rescheduleAction(apiReq);
    this.message = apiRes.message
    this.isLoading = false;
  }
}
