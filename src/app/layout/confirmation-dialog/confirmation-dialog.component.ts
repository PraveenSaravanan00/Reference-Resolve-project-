import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-confirmation-dialog',
  templateUrl: './confirmation-dialog.component.html',
  styleUrls: ['./confirmation-dialog.component.scss']
})
export class ConfirmationDialogComponent {

  constructor(private translateService: TranslateService) {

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
  
  @Input() visibleDialog!: boolean;
  @Input() message: string = this.translateService.instant('Are you sure you want to submit the form?');
  
  @Output() onConfirmEvent: EventEmitter<boolean> = new EventEmitter<boolean>();

  onConfirm() {
    this.onConfirmEvent.emit(true);
  }

  cancel() {
    this.onConfirmEvent.emit(false);
  }
}
