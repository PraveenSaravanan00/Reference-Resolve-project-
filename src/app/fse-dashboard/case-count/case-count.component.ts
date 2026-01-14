import { Component, OnInit } from '@angular/core';
import { Input } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-case-count',
  templateUrl: './case-count.component.html',
  styleUrls: ['./case-count.component.scss']
})
export class CaseCountComponent {

  @Input() countData: any;

  constructor(
    private translateService: TranslateService,
    private router: Router,
  ) { }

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

  checkFilter(tab: string) {
    let filter = sessionStorage.getItem('work-order-filter')
    if(tab === 'closed' && filter) {
      let temp = JSON.parse(filter);
      temp.calenderDate = temp.calenderDate ?  temp.calenderDate : temp.slaCalenderDate;
      filter = JSON.stringify(temp);
    }
    if(filter) {
      sessionStorage.setItem(`${tab}-work-order-filter`, filter);
    }
  }
  clickOnCard(label: string) {
    switch (label) {
      case ('New Order'): 
      this.checkFilter('new');    
      this.router.navigate(['home/work-order/new']);
        break;
      case ('Assigned'):
        this.checkFilter('assigned');   
        this.router.navigate(['home/work-order/assigned']);
        break;
      case ('Reschedule New'):
        this.checkFilter('new');
        this.router.navigate(['home/work-order/new'], { queryParams: { filterOption: 'Rescheduled' } });
        break;
      case ('Reschedule Assigned'):
        this.checkFilter('assigned');
        this.router.navigate(['home/work-order/assigned'], { queryParams: { filterOption: 'Rescheduled' } });
        break;
      case ('Accepted'):
        this.checkFilter('new');
        this.router.navigate(['home/work-order/new'], { queryParams: { filterOption: 'Accepted' } });
        break;
      case ('Started Trip'):
        this.checkFilter('assigned');
        this.router.navigate(['home/work-order/assigned'], { queryParams: { filterOption: 'En Route' } });
        break;
      case ('Checked In'):
        this.checkFilter('assigned');
        this.router.navigate(['home/work-order/assigned'], { queryParams: { filterOption: 'On Site' } });
        break;
      case ('Closed'):
        this.checkFilter('closed');
        this.router.navigate(['home/work-order/closed']);
        break;
      case ('Active'):
        break;
    }
  }
}
