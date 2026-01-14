import { ChangeDetectorRef, Component } from '@angular/core';
import { AnyARecord } from 'dns';
import { ToasterService } from 'src/app/core';

import * as _moment from "moment";
// tslint:disable-next-line:no-duplicate-imports
import { default as _rollupMoment } from "moment";
import { Common } from 'src/app/core/constants/messages';
import { WorkOrderService } from 'src/app/work-order/service';
import { TranslateService } from '@ngx-translate/core';

const moment = _rollupMoment || _moment;

interface CalendarItem {
  day: string;
  dayName: string;
  className: string;
  isWeekend: boolean;
}

@Component({
  selector: 'app-attendance',
  templateUrl: './attendance.component.html',
  styleUrls: ['./attendance.component.scss']
})
export class AttendanceComponent {

  userName: string = sessionStorage.getItem('userName') || 'NA';
  role: string | null = sessionStorage.getItem('role') ?? 'NA';
  country: string | null = sessionStorage.getItem('country') ?? 'NA';
  region: string | null = sessionStorage.getItem('region') ?? 'NA';
  commonMessages: any = Common;
  currentDate = moment();
  maxDateTIme = moment().add(2, "months");
  date = moment();
  minDate = new Date(`${this.currentDate.format('YYYY')}/${this.currentDate.format('MM')}/01`);
  maxDate =  new Date(`${this.maxDateTIme.format('YYYY')}/${this.maxDateTIme.format('MM')}/01`);
  monthYear = new Date();
  calendar: Array<CalendarItem[]> = [];
  uploadFileList: any[] = [];
  attachedFilesForm = new FormData();
  isLoading = false;
  woLimit = 1;

  filterFSE: any = '';
  countryFilter: string = '';
  countryList: any[] = [];
  subVendorFilter: string = '';
  subVendorIdList: any[] = [];
  vendorFilter: string = '';
  vendorList: any[] = [];
  fseList: any = {};
  assignedToList : any[] = [];
  monthlyAttendance: any = {};

  constructor(private toasterService: ToasterService,  private workOrderService: WorkOrderService, private changeDetector: ChangeDetectorRef, private translateService: TranslateService) { 
    this.calendar = this.createCalendar(this.date);
    this.getFSEAttendance();
    this.getFilterData();
    this.getFseList();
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
  
  createCalendar(month: moment.Moment) {
    this.monthlyAttendance = {};
    const daysInMonth = month.daysInMonth();
    const startOfMonth = month.startOf("months").format("ddd");
    const endOfMonth = month.endOf("months").format("ddd");
    const weekdaysShort = moment.weekdaysShort();
    const calendar: CalendarItem[] = [];

    const daysBefore = weekdaysShort.indexOf(startOfMonth);
    const daysAfter =
      weekdaysShort.length - 1 - weekdaysShort.indexOf(endOfMonth);

    const clone = month.startOf("months").clone();
    if (daysBefore > 0) {
      clone.subtract(daysBefore, "days");
    }

    for (let i = 0; i < daysBefore; i++) {
      calendar.push(this.createCalendarItem(clone, "previous-month"));
      clone.add(1, "days");
    }

    for (let i = 0; i < daysInMonth; i++) {
      calendar.push(this.createCalendarItem(clone, "in-month"));
      clone.add(1, "days");
    }

    for (let i = 0; i < daysAfter; i++) {
      calendar.push(this.createCalendarItem(clone, "next-month"));
      clone.add(1, "days");
    }
    return calendar.reduce(
      (pre: Array<CalendarItem[]>, curr: CalendarItem) => {
        if (pre[pre.length - 1].length < weekdaysShort.length) {
          pre[pre.length - 1].push(curr);
        } else {
          pre.push([curr]);
        }
        return pre;
      },
      [[]]
    );
    
  }

  createCalendarItem(data: moment.Moment, className: string) {
    const dayName = data.format("ddd");
    this.monthlyAttendance[className + ':' + data.format("DD")] = false;
    return {
      day: data.format("DD"),
      dayName,
      className,
      isWeekend: dayName === "Sun" || dayName === "Sat"
    };
  }

  public nextmonth() {
    this.date.add(1, "months");
    this.calendar = this.createCalendar(this.date);
    this.getFSEAttendance();
  }

  public previousmonth() {
    this.date.subtract(1, "months");
    this.calendar = this.createCalendar(this.date);
    this.getFSEAttendance();
  }

  onFileselected(target?: any) {
    let files = target.files;
    let allowedExtensions = /(\.xls|\.XLS|\.xlsx|\.XLSX)$/i;
    if ( files.length > 1) {
      this.toasterService.showToast(this.translateService.instant('Only 1 files allowed to upload'), 'warning');
       return;
    } else if (!allowedExtensions.exec(files[0].name)) {
      this.toasterService.showToast(this.translateService.instant('Invalid file type'), 'warning');
      return;
    } 
    // else if(!this.checkValidFileSize(files[0].size)){
    //   this.toasterService.showToast('warning', 'File size should not exceed 10 MB.');
    //   return;
    // } 
    else {
      let date = moment(this.monthYear);
      let formData = new FormData();
      let optionalFiles = files;
      let currentFileUpload: File;
      currentFileUpload = optionalFiles.item(0);
      formData.append('file', optionalFiles.item(0));
      formData.append('userName', this.userName);
      formData.append('month', date.format('M'));
      formData.append('year', date.format('YYYY'));
      this.attachedFilesForm = formData;
      this.uploadFileList = [];
      this.uploadFileList.push(files[0]);
    }
  }

  checkValidFileSize(size: number) {
    return Math.floor(size / (1024 ** 2)) < 10;
  }

  removeSelectedFile(index: number) {
    this.attachedFilesForm = new FormData();
    this.uploadFileList = [];
  }

  uploadBulkAttendance() {
    if(!this.uploadFileList.length) {
      this.toasterService.showToast(this.translateService.instant('No file is selected, Please select the file to upload attendance.'), 'warning');
      return
    }
    this.isLoading = true;
    this.workOrderService.UploadBulkAttendance(this.attachedFilesForm).subscribe({
      next: (res: any) => {
        if (res && res['status']) {
          this.toasterService.showToast(res['message'], 'success');
          this.uploadFileList = [];
          if(this.filterFSE) {
            this.getFSEAttendance();
          }
  
        } else {
          this.toasterService.showToast(res['message'], 'error');
        }
        this.isLoading = false;
      },
      error: error => {
        this.isLoading = false;
        this.toasterService.showToast(error['message'] ? error['message'] : this.translateService.instant('Something went wrong, please try again'), 'error');
      }
    })

  }

  getFseList() {
    this.fseList = {};
    const dataSet = {
      countryId: this.country,
      region: this.region,
      role: this.role,
      userName: this.userName,
      serviceProviderId: 'NA'
    };
    this.workOrderService.getWorkOrderFSE(dataSet).subscribe((res: any) => {
      this.fseList = res && res['output'] ? res['output'] : {};
      this.getAssignedToList();
    })
  }


  getAssignedToList() {
    this.assignedToList = [];
    if(this.fseList) {
      let keys = Object.keys(this.fseList);
      if(this.subVendorFilter) {
        keys = [this.subVendorFilter];
      }
      for(let key of keys) {
        for(let item of this.fseList[key]) {
          let data: any = {}
          data.fseUserName = item.engineerUserName;
          data.countryCode = item.engineerCountryId;
          data.vendorName = item.servicePartnerName;
          data.subVendorId = item.engineerSubVendorId;
          data.proficiency = item.engineerProficiency;
          data.fseFullName = item.engineerFullName;
          data.techId = item.engineerTechId;
          data.leapId = item.leapId;
          this.assignedToList.push(data);
        }
      }
    }
    this.assignedToList.sort((a, b) => a.fseFullName.localeCompare(b.fseFullName));
  }

  /**Get the work order filter data **/
  getFilterData() {
    this.workOrderService.getWorkOrderFilter({ filterType: 'NA', role: this.role, userName: this.userName, region: this.region }).subscribe((res: any) => {
      this.countryList = res && res['output'] && res['output']['countryList'] ? res['output']['countryList'] : [];
      this.vendorList = res && res['output'] && res['output']['vendorList'] ? res['output']['vendorList'] : [];
      this.vendorList.sort((a, b) => a.vendorName.localeCompare(b.vendorName));
      this.subVendorIdList = res && res['output'] && res['output']['subVendorIdList'] ? res['output']['subVendorIdList'] : [];
      this.subVendorIdList.sort((a, b) => a.subVendorId - b.subVendorId);
      this.changeDetector.detectChanges();
    })
  }

  applyFSEfilter(value: any, status: any, contains: any) {
    this.getFSEAttendance();
  }

  getFSEAttendance() {
    Object.keys(this.monthlyAttendance).forEach(v => this.monthlyAttendance[v] = false)
    this.woLimit = 1;
    if(!this.filterFSE) {
      return;
    }
    this.isLoading = true;
    this.workOrderService.getAttendance(this.filterFSE, this.date.format('M'), this.date.format('YYYY')).subscribe({
      next: (res: any) => {
        this.woLimit = res?.output?.limit || 1;
        if (res && res['status'] && res?.['output']?.['attendance']) {
          let data = res.output.attendance;
          let keys = Object.keys(data);
          for(let key of keys) {
            if(data[key] === 'P') {
              let dateKey = key.length > 1 ? key : ('0'+key)
              this.monthlyAttendance['in-month:'+ dateKey] = true;
            }
          }
  
        }
        this.isLoading = false;
      },
      error: error => {
        this.isLoading = false;
        this.toasterService.showToast(error['message'] ? error['message'] : this.translateService.instant('Something went wrong, please try again'), 'error');
      }
    })
  }

  submitAttendance() {
    if(this.woLimit <= 0) {
      this.toasterService.showToast(this.translateService.instant('Work order limit should be greater than 0'), 'warning');
      return;
    }
    let data = {
      "fseUserName": this.filterFSE,
      "userName": this.userName,
      "month":  this.date.format('M'),
      "year":  this.date.format('YYYY'),
      "limit": this.woLimit,
      "presentDays": this.getPresentDay()
    }
    this.isLoading = true;
    this.workOrderService.submitAttendance(data).subscribe({
      next: (res: any) => {
        if (res && res['status']) {
          this.toasterService.showToast(res['message'], 'success');
          this.uploadFileList = [];
  
        } else {
          this.toasterService.showToast(res['message'], 'error');
        }
        this.isLoading = false;
      },
      error: error => {
        this.isLoading = false;
        this.toasterService.showToast(error['message'] ? error['message'] : this.translateService.instant('Something went wrong, please try again'), 'error');
      }
    })
  }

  getPresentDay() {
    let list = [];
    let keys = Object.keys(this.monthlyAttendance);
    for(let key of keys) {
      if(this.monthlyAttendance[key]) {
        list.push(key.split(':')[1]);
      }
    }
    return list;
  }

  isDisableEvent() {
    let currentDate = new Date(`${this.currentDate.format('YYYY')}/${this.currentDate.format('MM')}/01`);
    let selectedDate = new Date(`${this.date.format('YYYY')}/${this.date.format('MM')}/01`);
    if(selectedDate < currentDate) {
      return true;
    }
    return false;
  }

  disableNextMonth() {
    let selectedDate =  new Date(`${this.date.format('YYYY')}/${this.date.format('MM')}/01`);
    if(selectedDate >= this.maxDate) {
      return true;
    }
    return false;
  }

  applyDropdownfilter(value: any, status: any, contains: any) {
    if (status === 'country') {
      this.vendorFilter = '';
      this.subVendorFilter = '';
      this.filterFSE = ''
      this.getFSEAttendance();
      this.getAssignedToList();
    } else if (status === 'primaryVendor') {
      this.subVendorFilter = '';
      this.filterFSE = ''
      this.getFSEAttendance();
      this.getAssignedToList();
    } else if(status === 'serviceProviderId') {
      this.filterFSE = ''
      this.getAssignedToList();
      this.getFSEAttendance();
    }

  }

  keyUp(event: any) {
    const charCode = event.charCode;
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
}
}
