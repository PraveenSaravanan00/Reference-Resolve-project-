import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { AposValidationService } from './apos-validation.service';
import { ToasterService } from 'src/app/core';
import { Common} from 'src/app/core/constants/messages';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-apos-validation',
  templateUrl: './apos-validation.component.html',
  styleUrls: ['./apos-validation.component.scss']
})
export class AposValidationComponent {

  userName: string | null = sessionStorage.getItem('userName');
  role: string | null = sessionStorage.getItem('role') ?? 'NA';
  region: string | null = sessionStorage.getItem('region') ?? 'NA';  
  timeZone : string | null = sessionStorage.getItem('timezone') ?? 'NA';
  commonMessages: any = Common;
  protected subscriptions: Subscription[] = [];
  msnValue: string = '';
  agentEmailID:string = '';
  safeUrl: SafeResourceUrl | undefined;
  isIframe:boolean = false;
  isLoading:boolean = false;
  isMSNError: boolean = false;
  isAgentEmailIDError:boolean = false
  agentEmailIDErrorMessage: any;
  formSubmitted: boolean = false; 

  constructor(private toasterService: ToasterService,private translateService: TranslateService,private sanitizer: DomSanitizer,private aposValidationService: AposValidationService){}

  ngDoCheck(): void {
    this.getLanguage();
  }

  getLanguage():void {
    let language = localStorage.getItem('selectedLanguage') || 'en';
    this.translateService.use(language);
  }

  getTranslation(key: string):void {
    return this.translateService.instant(key);
  }

  validateGmail(email: string): boolean {
    
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!email) {
      this.agentEmailIDErrorMessage = this.getTranslation('Please Enter the Agent email id');
      return false;
    } else if (!emailPattern.test(email)) {
      this.agentEmailIDErrorMessage = this.getTranslation('Please Enter the Valid email address');
      return false;
    }

    this.agentEmailIDErrorMessage = '';
    return true;
  }

  onInputChangeAgentMail(event: any):void{
    event.target.value = event.target.value.replace(/\s+/g, '');
  }

  onInputChange(event: any):void {
    const inputValue = event.target.value;
    const regex = /^[A-Z0-9]*$/;

    if (!regex.test(inputValue) || inputValue.length > 8) {
      event.target.value = inputValue.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    }
  }

  getAposValidationData(agentEmailID:any,msnValue:any):void {
    this.formSubmitted = true; 

    this.isAgentEmailIDError = !this.validateGmail(this.agentEmailID);
    this.isMSNError = !this.msnValue;

    if (this.isAgentEmailIDError || this.isMSNError) {
      return;
    }

    this.isLoading = true;
    let reqData = {
      "requestType": "Menu",
      "agentEmailId":agentEmailID,
      "msn": msnValue,
      "region": this.region,
      "userName": this.userName,
      "workOrder": "",
      "timeZone": this.timeZone,
      "role": this.role
    }
    const subscription = this.aposValidationService.getAposValidation(reqData).subscribe({
      next:(res: any) => {
        this.isLoading = false;
        if (res && res.output) {
          this.isIframe = true
          this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(res.output);
        }else{
          this.toasterService.showToast(this.translateService.instant(res.message), 'error');
        }
        this.isLoading = false;
      },
      error:(error) => {
        this.isLoading = false;
        this.toasterService.showToast(this.translateService.instant('Unable to fetch the record. Please check your internet connection or try again.'), 'error');
      }
    });
    this.subscriptions.push(subscription)
  }

}
