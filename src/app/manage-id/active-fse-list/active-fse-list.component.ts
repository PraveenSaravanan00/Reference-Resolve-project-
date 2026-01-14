import { Component, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import moment from 'moment';
import { Table } from 'primeng/table/table';
import { ManageridService } from 'src/app/_services/managerid.service';
import { Common } from 'src/app/core/constants/messages';

@Component({
  selector: 'app-active-fse-list',
  templateUrl: './active-fse-list.component.html',
  styleUrls: ['./active-fse-list.component.scss']
})
export class ActiveFseListComponent {

  @ViewChild('dt1') dt1!: Table;
  commonMessages: any = Common;
  userList: any = [];
  isLoading: boolean = false;
  userListCache: any = [];
  statusFilter = 'Active'

  constructor(private managerIdService: ManageridService, private translateService: TranslateService) {
  }
  
  ngOnInit(): void {
    this.getActiveEngineers();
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

  async getActiveEngineers() {
    this.isLoading = true;
    var Role = sessionStorage.getItem("role");
    var username = sessionStorage.getItem("userName");
    let data = {
      "fromDate":  moment(new Date()).format('YYYY-MM-DD'),
      "toDate": moment(new Date()).format('YYYY-MM-DD'),
      "role": Role,
      "userName": username
      }
    let apiRes = await this.managerIdService.getActivEngineers(data);
    if (apiRes && apiRes.output) {
      this.userList = apiRes.output.activeUserReportModel.map((user:any) => {
        user.status = user.isLoggedIn ? 'Logged In': 'Active'; 
       return user;
      });
      this.userListCache = JSON.parse(JSON.stringify(this.userList));
      this.isLoading = false;
    } else {
      this.userList = [];
      this.userListCache = [];
      this.isLoading = false;
    }
  }

  applyfilter($event: any, status: any, contains: any) {
    this.dt1.filter(($event.target as HTMLInputElement).value.trim(), status, 'contains')
  }

  applySttusfilter(statusFilter: string) {
    if(statusFilter === 'LoggedIn') {
      this.userList = this.userListCache.filter((data: any) => data.isLoggedIn === true);
    } else {
      this.userList = JSON.parse(JSON.stringify(this.userListCache));
    }
  }
}
