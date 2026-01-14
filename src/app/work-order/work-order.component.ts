import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { LayoutService } from '../layout/layout.service';
import { CommonService } from '../core';
import { WorkOrderService } from './service';
import * as moment from 'moment';
import { formatDate } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';


@Component({
  selector: 'work-order',
  templateUrl: './work-order.component.html',
  styleUrls: ['./work-order.component.scss']
})
export class WorkOrderComponent implements OnInit, OnDestroy {
  countSubscription!: any;
  country: string | null = sessionStorage.getItem('country');
  region: string | null = sessionStorage.getItem('region');
  role: string | null = sessionStorage.getItem('role');
  roleType: string | null = sessionStorage.getItem('roleType');
  userName: string | null = sessionStorage.getItem('userName');
  
  links: any[] = [
    { title: 'New Orders', fragment: 'new', type: 'newOrders', count: 0, i: 'assets/images/wo-new-order.png', url: 'dismissAll()' },
    { title: 'Assigned', fragment: 'assigned', type: 'assigned', count: 0, i: 'assets/images/wo-assigned.png', url: 'dismissAll()' },
    // { title: 'Rejected', fragment: 'rejected', type: 'rejected', count: 0, i: 'assets/images/wo-rejected.png', url: 'dismissAll()' },
    { title: 'Closed', fragment: 'closed', type: 'closed', count: 0, url: 'dismissAll()' }
  ];
  woCount!: any;

  constructor(
    public route: ActivatedRoute, 
    public router: Router, 
    private layoutservice: LayoutService, 
    private commonservice: CommonService, 
    private workOrderService: WorkOrderService, 
    private changeDetector: ChangeDetectorRef,
    private translateService: TranslateService,) { 
	this.countSubscription = commonservice.woCountChange.subscribe((value) => {
		this.links.map(i => {
			for ( let key in value) {
				if (i.type === key) i.count = value[key];
			}
		});
        this.changeDetector.detectChanges();
    });
  }

  ngOnInit(): void {
    if(this.roleType == 'DA') {
      this. links = [
        { title: 'Assigned', fragment: 'assigned', type: 'assigned', count: 0, i: 'assets/images/wo-assigned.png', url: 'dismissAll()' },
        { title: 'Closed', fragment: 'closed', type: 'closed', count: 0, url: 'dismissAll()' }
      ];
    }
    this.getStatusList();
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

  getStatusList(){
    const params = {
      region: this.region      
    };
    this.workOrderService.getStatusList(params).subscribe((res: any) => {
      let statusList = res && res['output'] ? res['output'] : [];
      this.commonservice.setStatuList(statusList)
      this.changeDetector.detectChanges();
    })
  }
  
  closeModal(){
    this.layoutservice.closeModal();
  }
  
  // getCountData() {
  //   const dataSet = {
  //     countryId: this.country ?? 'NA',
  //     region: this.region ?? 'NA',
  //     userName: this.userName,
  //     role: this.role,
  //     fromDate: moment().subtract(2, 'months').format('YYYY-MM-DD'),
  //     toDate: formatDate(new Date(), 'yyyy-MM-dd', 'en')
  //   };
  //   this.workOrderService.getWorkOrderCount(dataSet).subscribe((res: any) => {
	// 	this.woCount = res['output'];
	// 	this.links.map(i => {
	// 		for ( let key in this.woCount) {
	// 			if (i.type === key) i.count = this.woCount[key];
	// 		}
	// 	});
  //   	this.changeDetector.detectChanges();
  //   })
  // }
  
  ngOnDestroy () {
  sessionStorage.removeItem('new-work-order-filter');
  sessionStorage.removeItem('closed-work-order-filter');
  sessionStorage.removeItem('assigned-work-order-filter');
	this.countSubscription.unsubscribe();
  this.workOrderService.fseList = null;
  this.workOrderService.fseFilters = null;
  this.workOrderService.reasonList = [];
  }
}
