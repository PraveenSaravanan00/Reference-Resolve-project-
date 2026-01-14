import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Common, WorkOrder } from 'src/app/core/constants/messages';
import { WorkOrderService } from '../service/work-order.service';
import { ToasterService } from 'src/app/core';
import { TranslateService } from '@ngx-translate/core';
@Component({
  selector: 'app-multi-fse-assign',
  templateUrl: './multi-fse-assign.component.html',
  styleUrls: ['./multi-fse-assign.component.scss']
})
export class MultiFseAssignComponent {
  isLoading: boolean = false;
  commonMessages: any = Common;
  workOrderMessages: any = WorkOrder;
  @Input() assignMultiple!: boolean;
  @Input() woDetails: any[] = [];
  @Input() techList: any[] = [];
  @Input() searchReqtype: string = '';

  selcetedFse: any;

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

  getSONumbers() {
    let array = [];
    for(let data of this.woDetails) {
      array.push(data.soNumber)
    }
    return array;
  }
  
  assignedFSE() {
    this.isLoading = true;
    const userName = sessionStorage.getItem('userName')
    const dataSet = {
        assignedFse: this.selcetedFse.fseUserName,
        countryId: this.woDetails[0].country,
        profiencyLevel: this.selcetedFse.proficiency ?  this.selcetedFse.proficiency : 'NA',
        profiencyMatch: false,
        region: this.woDetails[0].region,
        soId:'NA',
        soNumbers: this.getSONumbers(),
        fseId: 'NA',
        requestType: this.searchReqtype,
        userName: userName,
        role: sessionStorage.getItem('role') ?? null,
        fseTechId : this.selcetedFse?.leapId
    };
    this.workOrderService.getContinueWorkOrder(dataSet).subscribe({
      next: (res: any) => {
		if(res['status']) {
            this.successNotify.emit(true)
			this.toasterService.showToast(res?.message, 'success');
			this.assignMultiple = false;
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
