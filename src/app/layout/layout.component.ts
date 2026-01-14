import { Router } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { LayoutService } from './layout.service';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '../core';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss']
})
export class LayoutComponent implements OnInit {
  sidebarExpanded!:boolean ;
  beforeLogin=false;
  isExpanded=true;
  constructor(private router: Router,private layoutService: LayoutService, private translateService: TranslateService, public authService: AuthService) {

   }

  ngOnInit(): void {
    let url=this.router.url
    if(url.includes('login')){
      alert(this.beforeLogin)
      this.beforeLogin=false;
    }
    this.getExpand();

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

  getExpand(){
    if (this.authService.isMobile()) {
      this.isExpanded = false;
    }
    this.layoutService.toggleSidebar.subscribe(data=>{
      this.isExpanded=data;
  });
  }
  getLogin(val:any){
      this.beforeLogin=val;
    }
}
