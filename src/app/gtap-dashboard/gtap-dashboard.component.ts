import { Component } from '@angular/core';
import { ToasterService } from '../core/toaster.service';
import { GtapService } from '../_services/gtap.service';
import { TranslateService } from '@ngx-translate/core';
import { Common } from '../core/constants/messages';
import moment from 'moment';
import { formatDate } from '@angular/common';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-gtap-dashboard',
  templateUrl: './gtap-dashboard.component.html',
  styleUrls: ['./gtap-dashboard.component.scss']
})
export class GtapDashboardComponent {
  userName: string | null = sessionStorage.getItem('userName');
  role: string | null = sessionStorage.getItem('role') ?? 'NA';
  roleType: string | null = sessionStorage.getItem('roleType') ?? 'NA';
  country: string | null = sessionStorage.getItem('country') ?? 'NA';
  region: string | null = sessionStorage.getItem('region') ?? 'NA';
  commonMessages: any = Common;
  isLoading: boolean = false;
  products: any[] = [];
  closeResult = '';
  getstartdate: any = moment().subtract(2, 'months').format('YYYY-MM-DD');
  getenddate: any = moment().add(0, 'months').format('YYYY-MM-DD');
  calenderDate!: any;
  getdefaultDate = (formatDate(this.getstartdate, 'yyyy/MM/dd', 'en') + '-' + formatDate(this.getenddate, 'yyyy/MM/dd', 'en'));
  ranges: any = {
    'Today': [moment(), moment()],
    'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
    'Last 7 Days': [moment().subtract(6, 'days'), moment()],
    'Last 30 Days': [moment().subtract(29, 'days'), moment()],
    'This Month': [moment().startOf('month'), moment().endOf('month')]
  }

  today: any = new Date();
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }

  getMinDate(): any {
    return formatDate(<any>moment().subtract(2, 'months'), 'yyyy-MM-dd', 'en');
  }
  constructor(private toasterService: ToasterService, private translateService: TranslateService, private gTapService: GtapService, private modalService: NgbModal) {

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

  ngOnInit() {
    this.getDashboardCount();
  }

  getDashboardCount() {
    this.isLoading = true;
    let data = {
      fromDate: this.getstartdate,
      toDate: this.getenddate,
      role: this.role,
      userName: this.userName
    }
    const subscription = this.gTapService.getGtapDashboardCount(data).subscribe({
      next: (res: any) => {
        this.modalService.dismissAll();
        this.isLoading = false;
        if (res?.output) {
          this.products = [];
          let keys = ['INTANSIT', 'FWD ACK PENDING', 'PENDING WITH PARTNER', 'PENDING FOR DC GENERATION', 'PENDING FOR AWB NO ENTRY']
          for (let key of keys) {
            let data = {
              label: key,
              aging0: res.output?.[key]?.['0-10'] || 0,
              aging11: res.output?.[key]?.['11-30'] || 0,
              aging30: res.output?.[key]?.['30+'] || 0,
              total: res.output?.[key]?.['total'] || 0,
            }
            this.products.push(data)
          }
        }

      },
      error: () => {
        this.modalService.dismissAll();
        this.isLoading = false;
      }
    })
  }

  onChange(date: any, key?: any) {
      if (date.startDate && date.endDate) {
        try {
          let startDate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
          let endDate = formatDate(date.endDate.subtract(0, 'day'), 'yyyy-MM-dd', 'en');
          if(this.getstartdate !== startDate || this.getenddate !== endDate) {
              this.getstartdate = formatDate(date.startDate, 'yyyy-MM-dd', 'en');
              this.getenddate = formatDate(date.endDate.subtract(0, 'day'), 'yyyy-MM-dd', 'en');
            // this.getTableData();
          }
        } catch (e) { }
      }
    }
  
    reset() {
      this.getstartdate = moment().subtract(2, 'months').format('YYYY-MM-DD');
      this.getenddate = moment().add(0, 'months').format('YYYY-MM-DD');
      this.getdefaultDate = (formatDate(this.getstartdate, 'yyyy/MM/dd', 'en') + '-' + formatDate(this.getenddate, 'yyyy/MM/dd', 'en'));
      this.calenderDate = '';
      this.getDashboardCount();
    }

    showModalDialog(content: any) {
      if(!this.calenderDate?.startDate && !this.calenderDate?.endDate) {
        this.calenderDate = '';
      }
        this.modalService.open(content, {
          ariaLabelledBy: 'modal-basic-title',
          windowClass: 'modalPopUpRight',
          size: 'lg',
          scrollable: true
        }).result.then((result) => {
          this.closeResult = `${this.translateService.instant('Closed with')}: ${result}`;
        }, (reason) => {
          this.closeResult = `${this.translateService.instant('Dismissed')} ${this.getDismissReason(reason)}`;
        });
      }
    
      getDismissReason(reason: any): string {
        if (reason === ModalDismissReasons.ESC) {
          return this.translateService.instant('by pressing ESC');
        } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
          return this.translateService.instant('by clicking on a backdrop');
        } else {
          return `with: ${reason}`;
        }
      }

}
