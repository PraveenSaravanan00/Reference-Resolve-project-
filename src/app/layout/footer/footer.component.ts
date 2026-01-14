import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { app_config } from 'src/app/core/constants/constants';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent implements OnInit {
  app_config: any = app_config;
  constructor(private translateService: TranslateService,) { }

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
