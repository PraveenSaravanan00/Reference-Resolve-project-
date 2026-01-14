import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Common, WorkOrder } from 'src/app/core/constants/messages';
import { WorkOrderService } from '../service/work-order.service';
import { ToasterService } from 'src/app/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'fse-dialog',
  templateUrl: './fse-dialog.component.html',
  styleUrls: ['./fse-dialog.component.scss']
})
export class FseDialogComponent implements OnInit {
  isLoading: boolean = false;
  commonMessages: any = Common;
  workOrderMessages: any = WorkOrder;
  @Input() fseDialog!: boolean;
  @Input() woItemDetail: any;

  @Output() fseNotify: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() successNotify: EventEmitter<boolean> = new EventEmitter<boolean>();

  constructor(private toasterService: ToasterService, private workOrderService: WorkOrderService, private translateService: TranslateService) { }

  ngOnInit(): void {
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

  cancel() {
    this.fseNotify.emit(false);
  }
  
  assignedFSE() {
    this.isLoading = true;
    const userName = sessionStorage.getItem('userName')
    const dataSet = {
        assignedFse: this.woItemDetail.selcetedFse ? this.woItemDetail.selcetedFse.fseUserName  : this.woItemDetail.fseDropdownResponse.fseUserName,
        countryId: this.woItemDetail.country,
        profiencyLevel: this.woItemDetail.proficiency?this.woItemDetail.proficiency: this.woItemDetail.selcetedFse.proficiency ? this.woItemDetail.selcetedFse.proficiency : 'NA',
        profiencyMatch: this.woItemDetail.profiencyMatch?this.woItemDetail.profiencyMatch:false,
        region: this.woItemDetail.region,
        soId: this.woItemDetail.soId ? this.woItemDetail.soId:'NA',
        soNumbers: [this.woItemDetail.soNumber],
        fseId: this.woItemDetail.fseId ? this.woItemDetail.fseId:'NA',
        requestType: this.woItemDetail.searchReqtype,
        userName: userName,
        role: sessionStorage.getItem('role') ?? null,
        fseTechId : this.woItemDetail?.selcetedFse?.leapId
    };
    this.workOrderService.getContinueWorkOrder(dataSet).subscribe({
      next: (res: any) => {
		if(res['status']) {
            this.successNotify.emit(true)
			this.toasterService.showToast(res?.message, 'success');
			this.fseDialog = false;
        } else this.toasterService.showToast(res?.message, 'error');
        this.isLoading = false;
      }, 
      error: error => {
		this.isLoading = false;
        this.toasterService.showToast(error?.message, 'error');
      }
    })
  }
  
}
