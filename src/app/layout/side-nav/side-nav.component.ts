import { LayoutService } from './../layout.service';
import { Component,  Input, OnInit, } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from 'src/app/core';

export interface Breadcrumb {
  label: string;
  url: string;
};
@Component({
  selector: 'app-side-nav',
  templateUrl: './side-nav.component.html',
  styleUrls: ['./side-nav.component.scss']
})
export class SideNavComponent implements OnInit {

  activeTab:any;
  activeSubMenu:any;
  subMenuList:any = [
    {action:'Manage Vendors',icon:'pi pi-user', route: 'vendor-management' },
    {action:'Add Vendor',icon:'pi pi-user-plus', route: 'vendor-management/add' }
    ];
  userSubMenuList:any = [
    {action:'Manage Users',icon:'pi pi-user', route: 'user-management/user-list' },
    {action:'Add user',icon:'pi pi-user-plus', route: 'user-management/add-user' }
    ];
  @Input() isExpanded!: boolean ;
  items:any;
  subMenuVisible: string = '';
  constructor( private layoutService: LayoutService,private router: Router, private translateService: TranslateService, public authService: AuthService) { 
    let loginNavDetails = JSON.parse(sessionStorage.getItem('userAccessList')!);
    let ReportDetails = JSON.parse(sessionStorage.getItem('reportDetails')!);
    let manageAccessList: any=  JSON.parse(sessionStorage.getItem('manageAccessList')!);
    if(!manageAccessList || (manageAccessList && !manageAccessList.length)) {
      loginNavDetails = loginNavDetails?.filter((element: any)=> (element.accessCode !== 'REMID')) 
    }
    let roletype = sessionStorage.getItem("roleType");
    if(roletype){
    const result = loginNavDetails.map((element: any) => {
       if(element.accessCode === "REINX"){
        element.routeName = 'inbox';
        element.icon = 'pi pi-envelope';
      }else if(element.accessCode === "REDAB" && (roletype == 'Warrior' || roletype == 'DA')){
        element.routeName = 'fse-dashboard';
        element.icon = 'pi pi-desktop';
      } else if(element.accessCode === "REDAB"){
        element.routeName = 'dashboard';
        element.icon = 'pi pi-desktop';
      }else if(element.accessCode === "REGTAPDAB"){
        element.routeName = 'gtap-dashboard';
        element.icon = 'ri-dashboard-line';
      }else if(element.accessCode === "REGTAP"){
        element.routeName = 'rpl-gtap';
        element.icon = 'pi pi-envelope';
      }else if(element.accessCode === "REMID"){
        element.routeName = 'manageid';
        element.icon = 'pi pi-id-card';
      }else if(element.accessCode === "RECCINX"){
        element.routeName = 'ciscoinbox';
        element.icon = 'pi pi-envelope';
      }else if(element.accessCode === "RERINX"){
        element.routeName = 'rpl';
        element.icon = 'pi pi-id-card';
      }else if(element.accessCode === "REFSE"){
        element.routeName = 'work-order';
        element.icon = 'ri-user-line text-base';
      }else if(element.accessCode === "RERBP"){
        element.routeName = 'report-issue';
        element.icon = 'ri-bug-line';
      }else if(element.accessCode === "RESFP"){
        element.routeName = 'suggest-feature';
        element.icon = 'ri-lightbulb-flash-line';
      }else if(element.accessCode === "RERBVP"){
        element.routeName = 'report-issue-view';
        element.icon = 'ri-bug-line';
      }else if(element.accessCode === "RESFVP"){
        element.routeName = 'suggest-feature-view';
        element.icon = 'ri-lightbulb-flash-line';
      } else if(element.accessCode === "REISGINX"){
        element.routeName = 'isg-inbox';
        element.icon = 'pi pi-envelope';
      }else if(element.accessCode === "REISGRPT"){
        element.routeName = 'consumption-import';
        element.icon = 'pi pi-file-import';
      }else if(element.accessCode === "REPAPOS"){
        element.routeName = 'apos-validation';
        element.icon = 'ri-file-add-line';
      }else if(element.accessCode === "REVDMU"){
        element.routeName = 'vendor-management';
        element.icon = 'pi pi-user';
      }else if(element.accessCode === "REUSM"){
        element.routeName = 'user-management';
        element.icon = 'pi pi-user';
      }else if(element.accessCode === "RECINX"){
        element.routeName = 'msn-approval';
        element.icon = 'pi pi-verified';
      }else{
        element.icon = '';
      }
      return element;
    });    
      this.items = result.filter((element: any) => (element.icon != "" && element.accessCode !== 'RERBP' && element.accessCode !== 'RESFP'))
    if(ReportDetails.length>0){
      this.items.push({
        accessCode: "REPORT",
        accessName: "Report",
        accessType: "Portal",
        icon: "pi pi-credit-card",
        routeName: "report"
      });
    }
    }
    if(location.href.includes('user-management')) {
      this.showSubMenu('REUSM');
    }
    if(location.href.includes('vendor-management')) {
      this.showSubMenu('REVDMU');
    }
  }
  
  ngOnInit(): void {
    this.isExpanded=true;
    this.layoutService.toggleSidebar.subscribe(data=>{
        this.isExpanded=data;
    });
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
  
  getRouterName(val: any){
    this.activeTab=val.accessName;
    localStorage.setItem('activeTab',this.activeTab)
    this.layoutService.setTabActive();
    this.layoutService.closeModal();
  }

  showSubMenu(activeMenu: string) {
    this.subMenuVisible = this.subMenuVisible === activeMenu ? '' : activeMenu;
    this.activeSubMenu = activeMenu === 'REUSM' ? this.userSubMenuList[0].route : this.subMenuList[0].route ;
    console.log(activeMenu);
  }

  getSubMenuList(menu: any) {
    return menu.routeName === 'user-management' ? this.userSubMenuList: this.subMenuList;
  }
  goTonavigate(path:string) {
    this.router.navigate([path]);
  }

  preventNavigation(event:any , routeName: any) {
    if(routeName!=='vendor-management'){
    this.router.navigate([`home/${routeName}`]);
    }
    event?.stopPropagation();
  }

  setActiveSubMenu(route:string,event:any){
    this.activeSubMenu=route;
    event?.stopPropagation();
  }
}