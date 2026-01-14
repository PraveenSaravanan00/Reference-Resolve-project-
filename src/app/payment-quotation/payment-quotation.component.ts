import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-payment-quotation',
  templateUrl: './payment-quotation.component.html',
  styleUrls: ['./payment-quotation.component.scss']
})
export class PaymentQuotationComponent implements OnInit {

  isLoading: boolean = false;

  constructor(private translateService: TranslateService) { }

  	ngOnInit(): void {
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

}
