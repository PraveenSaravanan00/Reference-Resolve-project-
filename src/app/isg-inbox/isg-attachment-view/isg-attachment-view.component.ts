import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-isg-attachment-view',
  templateUrl: './isg-attachment-view.component.html',
  styleUrls: ['./isg-attachment-view.component.scss']
})
export class IsgAttachmentViewComponent {
   @Input() isVisible!: boolean;
   @Input() soId: any;
   @Input() attachments: any;
   @Input() remark: any;
   @Output() onConfirmEvent: EventEmitter<boolean> = new EventEmitter<boolean>()
   
   constructor( private translateService: TranslateService) {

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

   close(){
    this.onConfirmEvent.emit(false)
   }
}
