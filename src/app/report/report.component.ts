import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LayoutService } from '../layout/layout.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-report',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.scss']
})
	
export class ReportComponent implements OnInit {

  links:any;
  navUrl!:string;
  constructor(public route: ActivatedRoute,public router: Router,public layoutservice: LayoutService, private translateService: TranslateService) {
   /* this.links = [
      { title: 'Report', fragment: 'report-tab' ,i:'assets/images/Report.png',url:'dismissAll()'},
      { title: 'Active User Report', fragment: 'active-user-report',i:'assets/images/active-user.png',url:'dismissAll()' },
      { title: 'Bulk Report', fragment: 'bulk-report',i:'assets/images/bulk-rep.png',url:'dismissAll()' },
      { title: 'Post Pre-Usage Report', fragment: 'post-pre-usage-report',i:'assets/images/post-pre-usage.png',url:'dismissAll()' },
      { title: 'DOA Validation Report', fragment: 'doa-report',i:'assets/images/doa-valid.png',url:'dismissAll()' },
      { title: 'RTV Report', fragment: 'rtv-report',i:'assets/images/Report.png',url:'dismissAll()' },
      { title: 'RTV Parts Return Status', fragment: 'rtv-parts-return',i:'assets/images/Report.png',url:'dismissAll()' },
      { title: 'EMEA IBM Active User Report', fragment: 'emea-ibm-active-user-report',i:'assets/images/Report.png',url:'dismissAll()' },
      { title: 'RPL Report', fragment: 'rpl-report',i:'assets/images/Report.png',url:'dismissAll()' },
    ]; 
 */
    let ReportDetails: any = JSON.parse(sessionStorage.getItem('reportDetails') || '[]');
    const result = ReportDetails.map((element:any)=>{
      if(element.accessCode === 'REAUR'){
        element.title = this.translateService.instant('Active User Report')
        element.fragment ='active-user-report'
        element.i ='assets/images/active-user.png'
        element.url ='dismissAll()' 
      }else if(element.accessCode === 'REBLR'){
        element.title = this.translateService.instant('Bulk Report')
        element.fragment ='bulk-report'
        element.i ='assets/images/bulk-rep.png'
        element.url ='dismissAll()' 
      }else if(element.accessCode === 'REPPUR'){
        element.title = this.translateService.instant('Post Pre-Usage Report')
        element.fragment ='post-pre-usage-report'
        element.i ='assets/images/post-pre-usage.png'
        element.url ='dismissAll()' 
      }else if(element.accessCode === 'REDVR'){
        element.title = this.translateService.instant('DOA Validation Report')
        element.fragment ='doa-report'
        element.i ='assets/images/doa-valid.png'
        element.url ='dismissAll()' 
      }else if(element.accessCode === 'RERTVR'){
        element.title = this.translateService.instant('RTV Returns')
        element.fragment ='rtv-report'
        element.i ='assets/images/Report.png'
        element.url ='dismissAll()' 
      }else if(element.accessCode === 'RERTVER'){
        element.title = this.translateService.instant('AWSP RTV Returns')
        element.fragment ='rtv-parts-return'
        element.i ='assets/images/Report.png'
        element.url ='dismissAll()' 
      }else if(element.accessCode === 'RERSBOM'){
        element.title = this.translateService.instant('SBOM')
        element.fragment ='sbom-report'
        element.i ='assets/images/Report.png'
        element.url ='dismissAll()' 
      }else if(element.accessName === 'EMEA IBM Active User Report'){
        element.title = this.translateService.instant('EMEA IBM Active User Report')
        element.fragment ='emea-ibm-active-user-report'
        element.i ='assets/images/Report.png'
        element.url ='dismissAll()' 
      }else if(element.accessCode === 'RERRPT'){
        element.title = this.translateService.instant('RPL Report')
        element.fragment ='rpl-report'
        element.i ='assets/images/Report.png'
        element.url ='dismissAll()' 
      }else if(element.accessCode === 'RECCRPT'){
        element.title = this.translateService.instant('Cisco Report')
        element.fragment ='oow-report'
        element.i = 'assets/images/Report.png'
        element.url ='dismissAll()' 
      }else if(element.accessCode === 'RECCBLR'){
        element.title = this.translateService.instant('Cisco Bulk Report')
        element.fragment ='oow-bulk-report'
        element.i ='assets/images/Report.png';
        element.url ='dismissAll()' 
      }else if(element.accessCode === 'RERPT'){
        element.title = this.translateService.instant('Report')
        element.fragment ='report-tab'
        element.i ='assets/images/Report.png';
        element.url ='dismissAll()' 
      }else if(element.accessCode === 'REPOSR'){
        element.title = this.translateService.instant('POSA Report')
        element.fragment ='pos-report'
        element.i ='assets/images/Report.png'
        element.url ='dismissAll()' 
      } else if(element.accessCode === 'REAPOSRPT'){
        element.title = this.translateService.instant('APOS Report')
        element.fragment ='apos-report'
        element.i ='assets/images/Report.png'
        element.url ='dismissAll()' 
      } else if(element.accessCode === 'REISGINX'){
        element.title = this.translateService.instant(element.accessName)
        element.fragment ='isg-report'
        element.i ='assets/images/Report.png'
        element.url ='dismissAll()' 
      } else if(element.accessCode === 'REGTAPRPT'){
        element.title = this.translateService.instant(element.accessName)
        element.fragment ='gtap-report'
        element.i ='assets/images/Report.png'
        element.url ='dismissAll()' 
      }
      /*else if(element.accessCode === 'RESURPT'){
        element.title = 'Customer Satisfaction Survey'
        element.fragment ='customer-survey-report'
        element.i ='assets/images/Report.png'
        element.url ='dismissAll()' 
      }*/
      else{
        element.i = '';
      }
      return element;
    })
    this.links = result.filter((element:any)=>element.i != "")  
    if(result[0].fragment){
      this.navUrl = result[0].fragment;
     this.router.navigate(['/home/report/'+ this.navUrl]);
    }
  }
  
  ngOnInit(): void {
  }

  ngDoCheck(): void {
    this.getLanguage();
  }

  getLanguage() {
   let language = localStorage.getItem('selectedLanguage') || 'en';
   this.translateService.use(language);
  }

  closeModal(){
    this.layoutservice.closeModal();
  }

  getTranslation(key: string) {
    return this.translateService.instant(key);
  }

}
