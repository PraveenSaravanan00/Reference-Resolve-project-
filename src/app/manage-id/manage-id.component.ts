import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-manage-id',
  templateUrl: './manage-id.component.html',
  styleUrls: ['./manage-id.component.scss']
})
export class ManageIdComponent implements OnInit {
  isLoading: boolean = false;
  userRole: any = sessionStorage.getItem('role');
  tabList: any=  JSON.parse(sessionStorage.getItem('manageAccessList')!);
  links: any[]= [
  ];
  
  constructor(public route: ActivatedRoute, public router: Router, private translateService: TranslateService) {}
  
  ngOnInit(): void {
    let url = this.router.url
    if(!url.includes('manageid/')) {
      this.loadDefaultURL();
    }
    if(this.tabList && this.tabList.length) {
      for(let tab of this.tabList) {
        if(tab.accessCode === 'REAEL') {
          this.links.push({ title: tab.accessName, fragment: 'activeEngineer', i: 'ri-user-line text-base' })
        }
        if(tab.accessCode === 'REASV') {
          this.links.push({ title: tab.accessName, fragment: 'subVendors', i: 'ri-user-add-line text-base' },)
        }
        if(tab.accessCode === 'REEAP') {
          this.links.push({ title: tab.accessName, fragment: 'engineerAccess', i: 'ri-user-line text-base'})
        }
        if(tab.accessCode === 'REEAPB') {
          this.links.push({ title: tab.accessName, fragment: 'bulkEngineerAccess', i: 'ri-user-line text-base' })
        }
        if(tab.accessCode === 'REFAL') {
          this.links.push({ title: tab.accessName, fragment: 'attendance', i: 'ri-user-line text-base' })
        }
      }
    }
  }

  loadDefaultURL() {
    if(this.tabList && this.tabList.length) {
      for(let tab of this.tabList) {
        if(this.tabList[0].accessCode === 'REAEL') {
          this.router.navigate(['home/manageid/activeEngineer']);
        } else if(this.tabList[0].accessCode === 'REASV') {
          this.router.navigate(['home/manageid/subVendors']);
        } else if(this.tabList[0].accessCode === 'REEAP') {
          this.router.navigate(['home/manageid/engineerAccess']);
        } else if(this.tabList[0].accessCode === 'REEAPB') {
          this.router.navigate(['home/manageid/bulkEngineerAccess']);
        } else if(this.tabList[0].accessCode === 'REFAL') {
          this.router.navigate(['home/manageid/attendance']);
        } else {
          this.router.navigate(['/login']);
        }
      }
    }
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