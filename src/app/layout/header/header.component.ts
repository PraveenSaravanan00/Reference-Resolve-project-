import { map, filter, first } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';
import { LayoutService } from './../layout.service';
import { Component, OnInit, Output, Input, EventEmitter, HostListener, ChangeDetectorRef } from '@angular/core';
import { AuthService } from 'src/app/core';
import { WorkOrderService } from 'src/app/work-order/service';
import { TranslateService } from '@ngx-translate/core';
import { Languages } from 'src/app/core/constants/constants';
import { environment } from 'src/environments/environment';

export interface Breadcrumb {
  label: string;
  url: string;
}

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  @Input() isExpanded: boolean = true;
  flagurlHost = 'assets/images/flags/';
  translateLanguages: any = Languages;
  selectedLang: any;
  @Output() toggleSidebar: EventEmitter<boolean> = new EventEmitter<boolean>();
  activeTab: any;
  opened: boolean = false;
  showMenu = false;
  role: string | null = sessionStorage.getItem('role') ?? 'NA';
  timezone: any = sessionStorage.getItem('timezone');
  userName!: string | null;
  fullName!: string | null;
  email!: string | null;
  country!: string | null;
  breadcrumbs$: Observable<Breadcrumb[]>;
  visibleBugDialog = false;
  visibleFeatureDialog = false;
  isShowNotification = false;
  userAccessList: any[] = JSON.parse(sessionStorage.getItem('userAccessList') || '[]');
  notifications: any[] = [];
  loader = false;

  constructor(private layoutService: LayoutService, private router: Router, public workOrderService: WorkOrderService, private cdr: ChangeDetectorRef,
    public authService: AuthService, private translateService: TranslateService,) {

    this.breadcrumbs$ = layoutService.breadcrumbs$;

  }

  ngOnInit(): void {
    //  this.onChangeLanguage(this.selectedLang.value);
    this.getLanguages();
    this.activeTab = localStorage.getItem('activeTab');
    this.layoutService.getTabActive.subscribe((e) => {
      this.activeTab = localStorage.getItem('activeTab');
    })
    this.userName = sessionStorage.getItem("userName");
    this.fullName = sessionStorage.getItem("fullName");
    this.email = sessionStorage.getItem("email");
    this.country = sessionStorage.getItem("country");
    this.trackUserLanguage();
    if (this.authService.isMobile()) {
      this.handleSidebarToggle();
    }
  }

  trackUserLanguage() {
    let data = {
      "languageCode": localStorage.getItem('selectedLanguage') || 'en',
      "userType": "Portal",
      "userName": this.userName,
      "countryId": sessionStorage.getItem('country'),
      "region": sessionStorage.getItem('region')
    }
    this.authService.trackUserLanguage(data).subscribe((data: any) => {
      if (data.status) {
      }
    })
  }

  getTranslation(key: string) {
    return this.translateService.instant(key);
  }

  getLanguages() {
    this.authService.getLanguages().pipe(first()).subscribe((data: any) => {
      if (data.status) {
        this.translateLanguages = data?.output.sort((a:any,b:any)=>a.name.localeCompare(b.name)) || [];        
        let language = localStorage.getItem('selectedLanguage') || 'en';
        this.translateService.use(language);
        if (language) {
          this.selectedLang = this.translateLanguages.find((data: any) => data.value === language);
        }
      }
    })
  }

  getSelectedFlagObj() {
    return this.translateLanguages.find((data: any) => data.value === this.selectedLang);
  }

  ngDoCheck(): void {
    this.getLanguage();
  }

  getLanguage() {
    let language = localStorage.getItem('selectedLanguage') || 'en';
    this.translateService.use(language);
  }

  @HostListener('document:click', ['$event'])
  documentClick(event: MouseEvent) {
    this.isShowNotification = false;
  }

  handleSidebarToggle() {
    this.isExpanded = !this.isExpanded;
    this.layoutService.setToggleValue(this.isExpanded);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  onConfirmationBug(event: any) {
    this.visibleBugDialog = event;
  }

  onConfirmationFeature(event: any) {
    this.visibleFeatureDialog = event;
  }

  showMenuLabel(accessCode: any) {
    return this.userAccessList.find((data: any) => data.accessCode === accessCode);
  }

  showNotification(event: any) {
    event.stopPropagation();
    this.isShowNotification = !this.isShowNotification;
    if (this.isShowNotification) {
      this.notifications = [];
      this.loader = true;
      let req = {
        "type": "Read",
        "userName": this.userName,
        "role": this.role,
        "timeZone": this.timezone,
        "workOrders": [],
      }
      const subscription = this.workOrderService.getWorkOrderNotifications(req).subscribe((res: any) => {
        this.notifications = res?.output
        this.loader = false;
      }, error => {
        this.loader = false;
      })

    }
  }

  markAsRead(index: number) {
    if (this.notifications[index].flag == true) {
      this.cdr.detectChanges();
      let req = {
        "type": "Un Read",
        "userName": this.userName,
        "role": this.role,
        "timeZone": this.timezone,
        "workOrders": [this.notifications[index]['workOrder']]
      }
      const subscription = this.workOrderService.getWorkOrderNotifications(req).subscribe((res: any) => {
        this.notifications[index].flag = false;
        this.workOrderService.notificationCount = this.notifications.filter(data => data.flag === true).length;
      }, error => {

      })
    }
  }

  markAllRead() {
    if (this.notifications.filter(data => data.flag == true).length) {
      this.notifications = this.notifications.map(data => {
        data.flag = false;
        return data;
      })
      let req: any = {
        "type": "Un Read",
        "userName": this.userName,
        "role": this.role,
        "timeZone": this.timezone,
        "workOrders": []
      }
      for (let data of this.notifications) {
        req['workOrders'].push(data.workOrder);
      }
      const subscription = this.workOrderService.getWorkOrderNotifications(req).subscribe((res: any) => {
        this.workOrderService.notificationCount = 0;
      }, error => {

      })
    }
  }

  isNotificationRead(index: number) {
    return this.notifications[index].flag == true;
  }

  isShowNotificationBadge() {
    if (this.workOrderService.notificationCount) {
      return true;
    }
    return false;
  }

  onChangeLanguage(value: any) {
    this.translateService.use(value);
    this.selectedLang = this.translateLanguages.find((data: any) => data.value === value);
    localStorage.setItem('selectedLanguage', value);
    this.trackUserLanguage();
  }
}
