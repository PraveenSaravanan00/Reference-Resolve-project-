import { Component, ViewChild } from '@angular/core';
import { ToasterService } from '../core';
import { TranslateService } from '@ngx-translate/core';
import { IsgInboxService } from '../isg-inbox/services/isg-inbox.service';

@Component({
  selector: 'app-consumption-import',
  templateUrl: './consumption-import.component.html',
  styleUrls: ['./consumption-import.component.scss']
})
export class ConsumptionImportComponent {

  @ViewChild('fileUpload') fileUpload: any;
  userName: any = sessionStorage.getItem('userName');
  timezone: any = sessionStorage.getItem('timezone');
  uploadFileList: any[] = [];
  isLoading = false;
  constructor(private toasterService: ToasterService, private translateService: TranslateService, private isgService: IsgInboxService) {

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

  onFileDrag(event: any) {
    this.uploadFile(event.dataTransfer.files);
  }

  onFileSelect(event: any) {
    this.uploadFile(event.target.files);
  }

  uploadFile(selectedFiles?: any) {
    let allowedExtensions = /(\.xls|\.xlsx)$/i;
    let files = selectedFiles ? selectedFiles : [];
    for (var i = 0; i < files.length; i++) {
     if (allowedExtensions.exec(files[i].name) && !this.checkValidFileSize(files[i].size)) {
        this.toasterService.showToast(this.getTranslation('File size should not exceed 10MB.'), 'warning');
        return false;
      } else {
        this.uploadFileList = [];
        this.uploadFileList.push(files[i]);
      }
    }
    this.fileUpload.nativeElement.value = '';
  }

  removeSelectedFile(index: number) {
    this.uploadFileList.splice(index, 1);
    this.fileUpload.nativeElement.value='';
   }

   checkValidFileSize(size: number) {
    return Math.floor(size / 1024 ** 2) < 10;
  }

  onClickSubmit() {
      this.isLoading = true;
      let formData = new FormData();
      formData.append('userName', this.userName);
      formData.append('timeZone', this.timezone);
      this.uploadFileList.forEach((currentValue, index) => {
        formData.append('file', this.uploadFileList[index]);
      });
      this.isgService.importIsgData(formData).subscribe({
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
          this.toasterService.showToast(error['message'] ? error['message'] : this.getTranslation('Something went wrong, please try again'), 'error');
        }
      })
  }
}
