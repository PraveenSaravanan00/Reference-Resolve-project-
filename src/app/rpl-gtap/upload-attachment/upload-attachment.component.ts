import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ToasterService } from 'src/app/core/toaster.service';
import { Observable, of } from 'rxjs';
import swal from 'sweetalert2';
import { LayoutService } from 'src/app/layout/layout.service';
import { WorkOrderService } from '../../work-order/service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-upload-attachment',
  templateUrl: './upload-attachment.component.html',
  styleUrls: ['./upload-attachment.component.scss']
})
export class UploadAttachmentComponent {
  @Input() isVisible!: boolean;
  @Output() onConfirmEvent: EventEmitter<boolean> = new EventEmitter<boolean>();
  @ViewChild('fileUpload') fileUpload: any;
  @ViewChild('fileUpload1') fileUpload1: any;
  @Input() selectedWO!: any;
  userName: string = sessionStorage.getItem('userName') || 'NA';
  role: string = sessionStorage.getItem('role') || 'NA';
  imageUploadLimit: number = 5;
  uploadFileList: any[] = [];
  uploadedVideo: any[] = []
  confirmationMessage = 'Are you sure you want to submit the form?';
  visibleDialog = false;
  uploadForm: FormGroup;
  isCancel = false;
  isSubmitForm = false;
  isLoading = false;

  constructor(private toasterService: ToasterService, private translateService: TranslateService, private workOrderService: WorkOrderService, private _fb: FormBuilder) { 
    this.uploadForm = this._fb.group({
      notes: ['',[Validators.required]],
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

  onFileDrag(event: any) {
    this.uploadFile(event.dataTransfer.files);
  }

  onFileSelect(event: any) {
    this.uploadFile(event.target.files);
  }

  uploadFile(selectedFiles?: any) {
    let allowedExtensions = /(\.pdf|\.doc|\.docx|\.xls|\.xlsx|\.ppt|\.pptx|\.msg|\.MSG|\.eml|\.EML)$/i;
    let files = selectedFiles ? selectedFiles : [];
    if (files.length > (this.imageUploadLimit - this.uploadFileList.length)) {
      this.toasterService.showToast(this.getTranslation('Only 5 files allowed to upload'), 'warning');
      return;
    } else {
      for (var i = 0; i < files.length; i++) {
        if (!files[i].type.includes('image/') && !allowedExtensions.exec(files[i].name)) {
          this.toasterService.showToast(this.getTranslation('Invalid file type'), 'warning');
          return false;
        } else if(files[i].type.includes('image/') && !this.checkValidImageSize(files[i].size)) {
          this.toasterService.showToast(this.getTranslation('Image size should not exceed 2MB.'), 'warning');
          return false;
        } else if(allowedExtensions.exec(files[i].name) && !this.checkValidFileSize(files[i].size)) {
          this.toasterService.showToast(this.getTranslation('File size should not exceed 10MB.'), 'warning');
          return false;
        } else if (this.chckDuplicateFile(this.uploadFileList, files[i]) > 0) {
          this.toasterService.showToast(this.getTranslation('Same file cannot be Uploaded again'), 'warning');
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
    if((this.uploadedVideo.length + this.uploadFileList.length) > 5) {
      this.toasterService.showToast(this.translateService.instant('Total 5 files are allowed to upload including video file.'), 'warning');
      return;
    }
    this.confirmationMessage = 'Are you sure you want to submit the form?';
    this.visibleDialog = true;
  }

  onConfirmation(save:boolean) {
    if(save && !this.isCancel) {
      this.isSubmitForm = true;
      let formData = new FormData();
      formData.append('workOrder', this.selectedWO);
      formData.append('userName', this.userName);
      formData.append('role', this.role);
      formData.append('notes', this.uploadForm.value.notes);
      this.uploadFileList.forEach((currentValue, index) => {
        formData.append('file', this.uploadFileList[index]);
      });
      if(this.uploadedVideo.length) {
        formData.append('file', this.uploadedVideo[0]);
      }
      this.isLoading = true;
      this.workOrderService.uploadWoAttachment(formData).subscribe({
        next: (res: any) => {
          this.isSubmitForm = false;
          if (res && res['status']) {
            this.toasterService.showToast(res['message'], 'success');
    
          } else {
            this.toasterService.showToast(res['message'], 'error');
          }
          this.isVisible = false;
          this.onConfirmEvent.emit(false);
          this.resetForm();
          this.isLoading = false;
        },
        error: (error:any) => {
          this.isSubmitForm = false;
          this.isLoading = false;
          this.toasterService.showToast(error['message'] ? error['message'] : this.getTranslation('Something went wrong, please try again'), 'error');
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
    this.uploadForm.reset();
    this.uploadFileList = [];
    this.uploadedVideo = [];
  }

  checkValidImageSize(size: number) {
    return Math.floor(size / 1024 ** 2) < 2;
  }

  checkValidVideoSize(size: number) {
    return Math.floor(size / 1024 ** 2) < 100;
  }

  checkValidFileSize(size: number) {
    return Math.floor(size / 1024 ** 2) < 10;
  }

  onConfirm() {
    this.resetForm();
    this.onConfirmEvent.emit(true);
  }

  cancel() {
    if(this.uploadForm.valid) {
      this.isCancel = true;
      this.confirmationMessage = "We would like to hear from you. Are you sure you don't want to submit this?";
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
