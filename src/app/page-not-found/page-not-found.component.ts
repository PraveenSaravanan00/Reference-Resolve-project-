import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-page-not-found',
  templateUrl: './page-not-found.component.html',
  styleUrls: ['./page-not-found.component.scss']
})
export class PageNotFoundComponent implements OnInit {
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
