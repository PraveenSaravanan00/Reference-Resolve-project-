import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { Common, WorkOrder } from 'src/app/core/constants/messages';
import { WorkOrderService } from '../service/work-order.service';
import { ToasterService } from 'src/app/core';
import * as moment from 'moment';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'reschedule-dialog',
  templateUrl: './reschedule-dialog.component.html',
  styleUrls: ['./reschedule-dialog.component.scss']
})
export class RescheduleDialogComponent implements OnInit {
  timeZone: string | null = sessionStorage.getItem('timezone');
  moment = moment;
  isLoading: boolean = false;
  commonMessages: any = Common;
  workOrderMessages: any = WorkOrder;
  isReschedule: boolean = false;
  today: any = new Date();
  date: any = new Date(Math.floor(this.today / (1000 * 60 * 5)) * (1000 * 60 * 5));
  rescheduleData: any = {
	reason: '',
	reasonOthers: '',
	rescheduleDate: moment().clone().add(1,'days').toISOString().split('T')[0],
  	rescheduleTime: moment(this.date).format('HH:mm'), //moment.utc().toDate()
  }
  todayDate = moment().clone().add(0,'days').toISOString().split('T')[0];
  selectedTime!: any;
  selectedSlot: any = '';
  defaultTime = '18:00:00';
  slots: any[] = [];
  note: string = '';
  rescheduleSameTime: boolean = false;
  @Input() rescheduleDialog!: boolean;
  @Input() rescheduleItem: any;
  @Input() reasonList: any;

  @Output() rescheduleNotify: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() rescheduleSuccessNotify: EventEmitter<boolean> = new EventEmitter<boolean>();
  
  constructor(private toasterService: ToasterService,
    private workOrderService: WorkOrderService,
    private changeDetector: ChangeDetectorRef,
    private modalService: NgbModal,
    private translateService: TranslateService) {
  }

  ngOnInit(): void {
    this.getTimeSlots();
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
    this.rescheduleNotify.emit(false);
  }

  getTimeSlots() {
    this.workOrderService.getTimeSlots().subscribe({
      next: (res: any) => {
        if (res['status']) {
          this.slots = res?.output || [];
        } else this.toasterService.showToast(res?.message, 'error');
      },
      error: error => {
        this.toasterService.showToast(error?.message, 'error');
      }
    })

  }
  
  rescheduleYes(content: any) {
    this.isReschedule = true;
    this.rescheduleDialog = false;    
    this.modalService.open(content, {
      ariaLabelledBy: 'modal-basic-title',
      windowClass: 'modalPopUpRight',
      size: 'lg',
      scrollable: true
    })
  }
  
  rescheduleDate(formValue: any) {
    this.isLoading = true;
    let selectedSlotValue: any = this.selectedSlot ? this.slots.find(data => data.display === this.selectedSlot)?.value : this.defaultTime;
    const userName = sessionStorage.getItem('userName');
    if (formValue.rescheduleDate == moment(this.rescheduleItem.scheduledDateAndTime, "DD-MMM-YYYY h:mm A").format('YYYY-MM-DD') &&
      this.selectedTime == moment(this.rescheduleItem.scheduledDateAndTime, "DD-MMM-YYYY h:mm A").format('H:mm')) {
      this.isLoading = false;
      return;
    }
    let utcDate = moment(new Date(`${formValue.rescheduleDate}`)).utc().format('YYYY-MM-DD HH:mm');
    let utcTime = moment(new Date(`${moment(utcDate).format('YYYY-MM-DD')} ${this.slots.find(data => data.value === selectedSlotValue)?.value}`)).utc().format('HH:mm');
    const dataSet = {        
        fseId: this.rescheduleItem.fseId?this.rescheduleItem.fseId:'NA',
        reason: formValue.reason ? formValue.reason : "",
        reasonOthers: formValue.reason !== 'Others' ? "" : formValue.reasonOthers ? formValue.reasonOthers : "",
        requestType: this.rescheduleItem.searchReqtype,
        rescheduleDate: moment(utcDate).format('YYYY-MM-DD'),
  		  rescheduleTime: utcTime,
  		  rescheduleDateLocal: formValue.rescheduleDate,
  		  rescheduleTimeLocal: this.selectedSlot ? this.selectedSlot : null,
        userName: userName,
        woNumber: this.rescheduleItem.soNumber,
        timeZone: this.timeZone,
        notes:this.note,
        role: sessionStorage.getItem('role') ?? null,
    };
    this.workOrderService.rescheduleByASP(dataSet).subscribe({
      next: (res: any) => {
        if (res['status']) {
          this.modalService.dismissAll();
          this.rescheduleSuccessNotify.emit(true)
          this.toasterService.showToast(res?.message, 'success');
          this.rescheduleDialog = false;
        } else this.toasterService.showToast(res?.message, 'error');
        this.isLoading = false;
      },
      error: error => {
        this.isLoading = false;
        this.toasterService.showToast(error?.message, 'error');
      }
    })
  }
  
  getTime(event: any) {
    this.selectedTime = event;
    if (this.rescheduleData.rescheduleDate == moment(this.rescheduleItem.scheduledDateAndTime, "DD-MMM-YYYY h:mm A").format('YYYY-MM-DD') &&
      this.selectedTime == moment(this.rescheduleItem.scheduledDateAndTime, "DD-MMM-YYYY h:mm A").format('H:mm')) {
      this.rescheduleSameTime = true;
    } else this.rescheduleSameTime = false;
  }
  
  dateChangeFn(event: any) {
    if (this.rescheduleData.rescheduleDate == moment(this.rescheduleItem.scheduledDateAndTime, "DD-MMM-YYYY h:mm A").format('YYYY-MM-DD') &&
      this.selectedTime == moment(this.rescheduleItem.scheduledDateAndTime, "DD-MMM-YYYY h:mm A").format('H:mm')) {
      this.rescheduleSameTime = true;
    } else this.rescheduleSameTime = false;
    if(this.rescheduleData.rescheduleDate === this.todayDate && this.selectedSlot) {
      let selectedSlotValue: any = this.slots.find(data => data.display === this.selectedSlot)?.value;
      if(this.isSlotDisabled(selectedSlotValue)) {
        this.selectedSlot = '';
      }
    }
  }

  isSlotDisabled(value: any) {
    let slotHour = 24;
    if(value !== '00:00:00') {
      slotHour = new Date(`12-11-2024 ${value}`).getHours() || 12;
    }
    let currentHour = new Date().getHours() || 12;
    console.log(slotHour, currentHour)
    if(this.rescheduleData.rescheduleDate === this.todayDate && slotHour <= currentHour) {
      return true;
    }
    return false;
  }
  
}
