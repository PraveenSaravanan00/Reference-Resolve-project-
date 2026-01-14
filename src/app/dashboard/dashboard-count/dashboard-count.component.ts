import { Component, OnInit } from '@angular/core';
import {  Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-dashboard-count',
  templateUrl: './dashboard-count.component.html',
  styleUrls: ['./dashboard-count.component.css']
})
export class DashboardCountComponent implements OnInit {
  @Input() countData: any;
  @Input() doaXNCount: any;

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
