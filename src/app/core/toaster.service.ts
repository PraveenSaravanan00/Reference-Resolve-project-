import { Injectable } from '@angular/core';
import { ToastrService, IndividualConfig } from 'ngx-toastr';

@Injectable({
  providedIn: 'root'
})
export class ToasterService {
  options: IndividualConfig;

  constructor(private toastr: ToastrService) {
      this.options = this.toastr.toastrConfig;
      this.options.positionClass = 'toast-top-center';
      this.options.progressBar = true;
      this.options.timeOut = 2000;
      this.options.disableTimeOut = false;
  }

  showToast(message: string, type: string, title?:string, option?:object) {
    this.options = Object.assign(this.options, option);
    this.toastr.show(message, title, this.options, 'toast-' + type);
  }

  hideToast(){
    this.toastr.clear();
  }
}