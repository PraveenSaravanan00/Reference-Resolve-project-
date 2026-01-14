import { Component, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { LayoutService } from '../layout/layout.service';
import { CommonService } from '../core';
import { WorkOrderService } from '../work-order/service/work-order.service';
import { TranslateService } from '@ngx-translate/core';
import { GtapService } from '../_services/gtap.service';
import moment from 'moment';

@Component({
  selector: 'app-rpl-gtap',
  templateUrl: './rpl-gtap.component.html',
  styleUrls: ['./rpl-gtap.component.scss']
})
export class RplGtapComponent {
  countSubscription!: any;
  country: string | null = sessionStorage.getItem('country');
  region: string | null = sessionStorage.getItem('region');
  role: string | null = sessionStorage.getItem('role');
  roleType: string | null = sessionStorage.getItem('roleType');
  userName: string | null = sessionStorage.getItem('userName');
  selectedRoute: string | undefined;
  getstartdate: any = moment().subtract(2, 'months').format('YYYY-MM-DD');
  getenddate: any = moment().add(0, 'months').format('YYYY-MM-DD');
  links: any[] = [
    { title: "Forward ACK", fragment: 'forward', value: '/forward', type: 'forward', count: 0, url: 'dismissAll()' },
    { title: "Pending Returns", fragment: 'pending', value: '/pending',  type: 'pending', count: 0, url: 'dismissAll()' },
    { title: "Ready to Return", fragment: 'ready', value: '/ready', type: 'ready', count: 0, url: 'dismissAll()' },
    { title: "Generated DC's", fragment: 'generated', value: '/generated', type: 'generated', url: 'dismissAll()' }
  ];

  woCount!: any;

  constructor(
    public route: ActivatedRoute,
    public router: Router,
    private layoutservice: LayoutService,
    private gTapService: GtapService, private changeDetector: ChangeDetectorRef, private commonService: CommonService,
    private translateService: TranslateService,) {
    this.countSubscription = commonService.gtapCountChange.subscribe((value) => {
      this.links.map(i => {
        for (let key in value) {
          if (i.type === key) i.count = value[key];
        }
      });
      this.changeDetector.detectChanges();
    });
  }

  ngOnInit(): void {
    let currentUrl = this.router.url;
    const matchedItem = this.links.find(item => currentUrl.includes(`${item.value}`));
    this.selectedRoute = matchedItem ? matchedItem : undefined;
    this.getCountData();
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

   getCountData(exportFlag?: boolean) {
      const dataSet: any = {
        searchReqtype: 'Pending',
        fromDate: this.getstartdate,
        toDate: this.getenddate,
        commonSearch: '',
        role: this.role,
        userName: this.userName,
        timeZone: sessionStorage.getItem('timezone'),
        region: this.region,
        pageNumber: 0,
        pageSize: 1,
        exportFlag:false,
        sortBy: 'asc'
      };
      const subscription = this.gTapService.getGtapWorkOrder(dataSet).subscribe({
        next: (res: any) => {
          this.commonService.setGtapCountChange(res['output']?.countResponse || {});
        },
        error: error => {
         
        }
      })
    }

  closeModal() {
    this.layoutservice.closeModal();
  }

  navigateTo(route: any) {
    this.router.navigate([`home/rpl-gtap/${route.fragment}`]);
  }

  ngOnDestroy() {
    this.countSubscription.unsubscribe();
  }
}
