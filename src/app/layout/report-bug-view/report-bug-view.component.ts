import { Component, ViewChild } from '@angular/core';
import { Common } from 'src/app/core/constants/messages';
import { LayoutService } from '../layout.service';
import { ToasterService } from 'src/app/core';
import moment from 'moment';
import { DisplayImagesComponent } from 'src/app/shared/component/display-images/display-images.component';
import { DisplayVideosComponent } from 'src/app/shared/component/display-videos/display-videos.component';
import { formatDate } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { SortEvent } from 'primeng/api';

@Component({
  selector: 'app-report-bug-view',
  templateUrl: './report-bug-view.component.html',
  styleUrls: ['./report-bug-view.component.scss']
})
export class ReportBugViewComponent {
  @ViewChild(DisplayImagesComponent) imageComponent!: DisplayImagesComponent;
  @ViewChild(DisplayVideosComponent) videoComponent!: DisplayVideosComponent;
  userName: string = sessionStorage.getItem('userName') || 'NA';
  role: string = sessionStorage.getItem('role') || 'NA';
  timeZone = sessionStorage.getItem('timezone');
  commonMessages: any = Common;
  bugList: any = [];
  isLoading: boolean = false;
  bugListCache: any = [];
  imageUrl : any[] = [];
  videoUrl: any;
  showImage = false;
  showVideo = false;
  getstartdate: any = moment().subtract(2, 'months').format('YYYY-MM-DD');
  getenddate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  calenderDate!: any;
  today: any = new Date();
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }

  getMinDate(): any {
    return formatDate(<any>moment().subtract(12, 'months'), 'yyyy-MM-dd', 'en');
  }
  getdefaultDate = (formatDate(this.getstartdate, 'yyyy/MM/dd', 'en') + '-' + formatDate(this.getenddate, 'yyyy/MM/dd', 'en'));

  constructor(private toasterService: ToasterService, private layoutService: LayoutService, private translateService: TranslateService) { 
  }

  ngOnInit(): void {
    this.getIssueList();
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

  getIssueList() {
    this.isLoading = true;
    let data = {
      "fromDate": this.getstartdate,
      "toDate": this.getenddate,
      "role": this.role,
      "userName": this.userName,
      'timeZone': this.timeZone
    }
    this.layoutService.getReportedIssues(data).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.bugList = res?.output || []
        console.log(res);        
      },
      error: error => {
        this.isLoading = false;
        this.toasterService.showToast(error['message'] ? error['message'] : this.translateService.instant('Something went wrong, please try again'), 'error');
      }
    })
  }

  showAttachedImages(url: string) {
    let images = url ?  url.split(',') : [];
    this.imageUrl = images;
    this.imageComponent.imageClick(0);
  }

  showAttachedVideos(url: string) {
    this.videoUrl = url
    this.videoComponent.videoClick();
  }

  customSort(event: SortEvent) {
        event.data?.sort((data1, data2) => {
          if (event.field === 'dateTime') {
            data1 = { ...data1, [event.field]: data1[event.field].replace('.', ':') };
            data2 = { ...data2, [event.field]: data2[event.field].replace('.', ':') }
            let value1 = moment(data1[event.field]);
            let value2 = moment(data2[event.field]);
            let result = null;
    
            if (value1 == null && value2 != null)
              result = -1;
            else if (value1 != null && value2 == null)
              result = 1;
            else if (value1 == null && value2 == null)
              result = 0;
            else
              result = moment(value1).isBefore(value2) ? -1 : (moment(value1).isAfter(value2)) ? 1 : 0;
    
            return (event.order! * result);
          } else {
            let value1 = data1[event.field!];
            let value2 = data2[event.field!];
            let result = null;
    
            if (value1 == null && value2 != null)
              result = -1;
            else if (value1 != null && value2 == null)
              result = 1;
            else if (value1 == null && value2 == null)
              result = 0;
            else if (typeof value1 === 'string' && typeof value2 === 'string')
              result = value1.localeCompare(value2);
            else
              result = (value1 < value2) ? -1 : (value1 > value2) ? 1 : 0;
    
            return (event.order! * result);
          }
        });
      }

  onChange(date: any) {
    if (date.startDate && date.endDate) {
      try {
        this.getstartdate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
        this.getenddate = formatDate(date.endDate.subtract(0, 'day'), 'yyyy-MM-dd', 'en');
        this.getIssueList();
      } catch (e) { }
    }
  }
}
