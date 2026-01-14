import { Component } from '@angular/core';
import { app_config } from '../core/constants/constants';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '../core';
import { first } from 'rxjs';

@Component({
  selector: 'app-privacy-policy',
  templateUrl: './privacy-policy.component.html',
  styleUrls: ['./privacy-policy.component.scss']
})
export class PrivacyPolicyComponent {

  flagurlHost =  'assets/images/flags/';
	translateLanguages: any = [];
  selectedLang: any;

  constructor(private translateService: TranslateService,private authService: AuthService,) {
    this.getLanguages();
  }

  app_config: any = app_config;

  ngDoCheck(): void {
    this.getLanguage();
  }

  getLanguage() {
   let language = localStorage.getItem('selectedLanguage') || 'en';
   this.translateService.use(language);
  }

  getTranslation(key: string) {
    // return key;
    return this.translateService.instant(key);
  }

  getLanguages() {
		this.authService.getLanguages().pipe(first()).subscribe((data: any) => {
			if(data.status) {
        this.translateLanguages = data?.output.sort((a:any,b:any)=>a.name.localeCompare(b.name)) || [];        
				let language = localStorage.getItem('selectedLanguage') || 'en';
				this.translateService.use(language);
				if(language) {
					this.selectedLang = this.translateLanguages.find((data: any) => data.value === language);
				}
			}
		})
	}

	onChangeLanguage(value: any) {
		this.translateService.use(value);
		this.selectedLang = this.translateLanguages.find((data: any) => data.value === value);
		localStorage.setItem('selectedLanguage', value);
	}

}
