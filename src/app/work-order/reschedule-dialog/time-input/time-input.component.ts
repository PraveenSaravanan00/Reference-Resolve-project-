import { Component, OnDestroy, OnChanges, Input, Output, EventEmitter } from '@angular/core';
import { UntypedFormGroup, FormControl, Validators, UntypedFormBuilder } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

interface SelectedTime {
  hour: string;
  minute: string;
  imperial: boolean;
  anteMeridiem: boolean;
}

@Component({
  selector: 'app-time-input',
  templateUrl: './time-input.component.html',
  styleUrls: ['./time-input.component.scss']
})
export class TimeInputComponent implements OnChanges, OnDestroy {
  @Input() time!: string;
  @Input() interval: number = 0;
  @Input() imperial: boolean = true;
  @Output() changedTime = new EventEmitter<string>();
  timeForm!: UntypedFormGroup;
  hours!: string[];
  minutes: string[] = ['00','05','10','15','20','25','30','35','40','45','50','55'];

  private changesSub: Subscription;
  private timeRegex = /[0-9]{2}:[0-9]{2}[ ]{0,1}[PpAa]{0,1}[Mm]{0,1}/;

  constructor(private fb: UntypedFormBuilder, private translateService: TranslateService) {
    this.createForm();
    this.changesSub = this.timeForm.valueChanges.subscribe((values) => {
      let hour = +values.hour;
      if (values.imperial) {
        hour = hour > 12 ? hour - 12 : hour;
        const hourValue = hour > 9 ? hour : '0' + hour;
        this.timeForm.patchValue({ hour: hourValue }, { emitEvent: false });
        const hour24 = !(JSON.parse(values.anteMeridiem)) && hour === 12 ? 0 : JSON.parse(values.anteMeridiem) && hour < 12 ? hour + 12 : hour;
        const hourValue24 = hour24 > 9 ? hour24 : '0' + hour24;
        this.changedTime.emit(`${hourValue24}:${values.minute}`);
      } else {
        this.changedTime.emit(`${values.hour}:${values.minute}`);
      }

      this.hours = Array.from({ length: values.imperial ? 12 : 23 }, (_, i) => {
        if (i+1 < 10) {
          return `0${i+1}`;
        }
        return `${i+1}`;
      });
      /*this.minutes = Array.from({ length: 60 }, (_, i) => {
        if (i < 10) {
          return `0${i}`;
        }
        return `${i}`;
      });*/
    });
  }

  ngOnChanges() {
    this.timeForm.patchValue(this.validateTime(this.time, this.imperial));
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

  ngOnDestroy() {
    if (this.changesSub) {
      this.changesSub.unsubscribe();
    }
  }

  private createForm() {
    const selectedTime = this.validateTime(this.time, this.imperial);
    this.timeForm = this.fb.group(selectedTime);
  }

  private validateTime(time: string, imperial: boolean): SelectedTime {
    const selectedTime = {
      imperial,
      hour: '09',
      minute: '00',
      anteMeridiem: true,
    } as SelectedTime;
    const timeValues = this.timeRegex.exec(time);
    if (timeValues && timeValues.length > 0) {
      const timeValue = timeValues[0] && timeValues[0].toLowerCase();
      if (timeValue) {
        const anteMeridiem = timeValue.indexOf('am') !== -1;
        if (anteMeridiem || timeValue.indexOf('pm') !== -1) {
          selectedTime.anteMeridiem = anteMeridiem;
        }
        selectedTime.hour = timeValue.slice(0, 2);
        selectedTime.minute = timeValue.slice(3, 5);
        selectedTime.anteMeridiem = +selectedTime.hour > 12 ? true : false;
      }   
    }
    return selectedTime;
  }
}
