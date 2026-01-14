import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ToasterService } from 'src/app/core/toaster.service';
import { LayoutService } from '../layout.service';
import { Observable, of } from 'rxjs';
import swal from 'sweetalert2';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-report-bug',
  templateUrl: './report-bug.component.html',
  styleUrls: ['./report-bug.component.scss']
})
export class ReportBugComponent {
  @Input() isVisible!: boolean;
  @Output() onConfirmEvent: EventEmitter<boolean> = new EventEmitter<boolean>();
  @ViewChild('fileUpload') fileUpload: any;
  @ViewChild('fileUpload1') fileUpload1: any;
  userName: string = sessionStorage.getItem('userName') || 'NA';
  role: string = sessionStorage.getItem('role') || 'NA';
  imageUploadLimit: number = 3;
  uploadFileList: any[] = [];
  uploadedVideo: any[] = []
  confirmationMessage = this.translateService.instant('Are you sure you want to submit the form?');
  visibleDialog = false;
  issueForm: FormGroup;
  isCancel = false;
  isSubmitForm = false;
  isLoading = false;

  constructor(private toasterService: ToasterService, private layoutService: LayoutService, private _fb: FormBuilder, private translateService: TranslateService) { 
    this.issueForm = this._fb.group({
      issue: ['',[Validators.required]],
    });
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

  onImageDrag(event: any) {
    this.uploadImage(event.dataTransfer.files);
  }

  onImageSelect(event: any) {
    this.uploadImage(event.target.files);
  }
  
  uploadImage(selectedFiles?: any) {
    let files = selectedFiles ? selectedFiles : [];
    if (files.length > (this.imageUploadLimit - this.uploadFileList.length)) {
      this.toasterService.showToast(this.translateService.instant('Only 3 files allowed to upload'), 'warning');
      return;
    } else {
      for (var i = 0; i < files.length; i++) {
        if (!files[i].type.includes('image/')) {
          this.toasterService.showToast(this.translateService.instant('Invalid file type'), 'warning');
          return false;
        } else if(!this.checkValidImageSize(files[i].size)) {
          this.toasterService.showToast(this.translateService.instant('File size should not exceed 4MB.'), 'warning');
          return false;
        } else if (this.chckDuplicateFile(this.uploadFileList, files[i]) > 0) {
          this.toasterService.showToast(this.translateService.instant('Same file cannot be Uploaded again'), 'warning');
          return false;
        } else {
          this.uploadFileList.push(files[i]);
       }
      }
    }
    this.fileUpload.nativeElement.value='';
  }

  chckDuplicateFile(files: any[], currentFile: any) {
    return files.filter((file)=>file.name === currentFile.name).length
  }

  removeSelectedFile(index: number) {
    this.uploadFileList.splice(index, 1);
    this.fileUpload.nativeElement.value='';
   }

   removeVideoFile(index: number) {
    this.uploadedVideo.splice(index, 1);
    this.fileUpload1.nativeElement.value='';
   }

   onVideoDrag(event: any) {
    this.uploadVideo(event.dataTransfer.files);
  }

  onVideoSelect(event: any) {
    this.uploadVideo(event.target.files);
  }

  uploadVideo(selectedFiles: any) {
    let files = selectedFiles ? selectedFiles : [];
    if (files.length > (1 - this.uploadedVideo.length)) {
      this.toasterService.showToast(this.translateService.instant('Only 1 files allowed to upload'), 'warning');
      return;
    } else {
      for (var i = 0; i < files.length; i++) {
        if (!files[i].type.includes('video/')) {
          this.toasterService.showToast(this.translateService.instant('Invalid file type'), 'warning');
          return false;
        } else if(!this.checkValidVideoSize(files[i].size)) {
          this.toasterService.showToast(this.translateService.instant('Video size should not exceed 100MB.'), 'warning');
          return false;
        } else if (this.chckDuplicateFile(this.uploadedVideo, files[i]) > 0) {
          this.toasterService.showToast(this.translateService.instant('Same file cannot be Uploaded again'), 'warning');
          return false;
        } else {
          this.uploadedVideo.push(files[i]);
       }
      }
    }
    this.fileUpload1.nativeElement.value='';
  }

  onClickSubmit() {
    this.confirmationMessage = this.translateService.instant('Are you sure you want to submit the form?');
    this.visibleDialog = true;
  }

  onConfirmation(save:boolean) {
    if(save && !this.isCancel) {
      this.isSubmitForm = true;
      let formData = new FormData();
      formData.append('requestType', 'Report Bug');
      formData.append('userName', this.userName);
      formData.append('role', this.role);
      formData.append('text', this.issueForm.value.issue);
      if(this.uploadFileList.length) {
        this.uploadFileList.forEach((currentValue, index) => {
          formData.append('images', this.uploadFileList[index]);
        });
      }
      
      if(this.uploadedVideo.length) {
        formData.append('videos', this.uploadedVideo[0]);
      }
      this.isLoading = true;
      this.layoutService.ReportIssue(formData).subscribe({
        next: (res: any) => {
          this.isSubmitForm = false;
          if (res && res['status']) {
            this.toasterService.showToast(res['message'], 'success');
            this.resetForm();
            this.isVisible = false;
            this.onConfirmEvent.emit(false);
          } else {
            this.toasterService.showToast(res['message'], 'error');
          }
          
          this.isLoading = false;
        },
        error: error => {
          this.isSubmitForm = false;
          this.isLoading = false;
          this.toasterService.showToast(error['message'] ? error['message'] : this.translateService.instant('Something went wrong, please try again'), 'error');
        }
      })
    } else if(this.isCancel && save){
      this.resetForm();
      this.isCancel = false;
      this.visibleDialog = true;
      this.isVisible = false;
      this.onConfirmEvent.emit(false);
    } else if(this.isCancel && !save) {
      this.isCancel = false;
      this.visibleDialog = false;
    }
    this.visibleDialog = false;
  }

  resetForm() {
    this.issueForm.reset();
    this.uploadFileList = [];
    this.uploadedVideo = [];
  }

  checkValidImageSize(size: number) {
    return Math.floor(size / 1024 ** 2) < 4;
  }

  checkValidVideoSize(size: number) {
    return Math.floor(size / 1024 ** 2) < 100;
  }

  onConfirm() {
    this.onConfirmEvent.emit(true);
  }

  cancel() {
    if(this.issueForm.valid) {
      this.isCancel = true;
      this.confirmationMessage = this.translateService.instant("We would like to hear from you. Are you sure you don't want to submit this?");
      this.visibleDialog = true;
    } else {
      this.resetForm();
      this.onConfirmEvent.emit(false);
    }
  }

  isShowTooltip(e: any) {
    return e.scrollWidth <= e.clientWidth;
  }
}
