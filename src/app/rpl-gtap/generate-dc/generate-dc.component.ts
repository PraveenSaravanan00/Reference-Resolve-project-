import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ToasterService } from 'src/app/core/toaster.service';
import { Observable, of } from 'rxjs';
import swal from 'sweetalert2';
import { LayoutService } from 'src/app/layout/layout.service';
import { WorkOrderService } from '../../work-order/service';
import { TranslateService } from '@ngx-translate/core';
import moment from 'moment';
import { GtapService } from 'src/app/_services/gtap.service';
import { MatAutocompleteTrigger } from '@angular/material/autocomplete';

@Component({
  selector: 'app-generate-dc',
  templateUrl: './generate-dc.component.html',
  styleUrls: ['./generate-dc.component.scss']
})
export class GenerateDcComponent {
  @ViewChild(MatAutocompleteTrigger) vendorAutoTrigger!: MatAutocompleteTrigger;
  @Input() isVisible!: boolean;
  @Input() action = 'Add'
  @Input() awbNo: any;
  @Output() onConfirmEvent: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Input() set selectedWOs(value: any) {
    if(value) {
      this.selectedWOList = value;
    let soNumbers = [];
    let lineIds: any[] = [];
    for (let wo of this.selectedWOList) {
      soNumbers.push(wo.soNumber)
      lineIds.push(wo.soLineId);
    }
    this.getSoLineIdList(soNumbers, lineIds);
    }
    
  }
  @Input() set woAndLineIds(value: any) {
    if(value) {
      let soNumbers = [];
      let lineIds: any[] = [];
      soNumbers = value.soNumbers;
      lineIds = value.soLineIds;
      this.dcNo = value.dcNo;
      this.getSoLineIdList(soNumbers, lineIds);
    }
  }
  userName: string = sessionStorage.getItem('userName') || 'NA';
  role: string = sessionStorage.getItem('role') || 'NA';
  visibleDialog = false;
  isLoading = false;
  currentDate = moment(new Date()).format('DD-MM-YYYY');
  selectedCourier: any;
  tags: string[] = [];
  selectedWOList: any[] = [];
  logisticsList: any[] = [];
  soNumbers: any = [];
  lineIdAndQtys: any = []
  soNumber = '';
  dcNo: any
  vendorAddress: string = "";
  vendorAddressList: any[] = [];
  filteredVendorAddressList: string[] = [];
  constructor(private toasterService: ToasterService, private translateService: TranslateService, private gTapService: GtapService, private _fb: FormBuilder) {
  }

  ngOnInit() {
    this.getLogisticsList();
  }
  ngDoCheck(): void {
    this.getLanguage();
  }

  getLogisticsList() {
    this.isLoading = true;
    const subscription = this.gTapService.getLogisticsList().subscribe({
      next: (res: any) => {
        this.isLoading = false;
        if (res?.data) {
          this.logisticsList = res.data;
          // this.logisticsList = this.logisticsList.map(data => data.value = data.name);
          if (this.logisticsList.length) {
            this.selectedCourier = this.logisticsList[0].id;
          }
        }
      },
      error: error => {
        this.isLoading = false;
      }
    })
  }

  getLanguage() {
    let language = localStorage.getItem('selectedLanguage') || 'en';
    this.translateService.use(language);
  }

  getTranslation(key: string) {
    return this.translateService.instant(key);
  }


  chckDuplicateFile(files: any[], currentFile: any) {
    return files.filter((file) => file.name === currentFile.name).length
  }

  addSoLineIdList() {
    this.isLoading = true;
    this.soNumber = this.soNumber ? this.soNumber.replace(/\s+/g, '').trim() : ''
    let list = this.soNumber.split(',');
    if (this.soNumber) {
      let data = {
        soNumber: list,
        role: this.role,
        userName: this.userName
      }
      const subscription = this.gTapService.getSoLineIdList(data).subscribe({
        next: (res: any) => {
          if (res?.output) {
            let list = res?.output || []
            let existingList = this.lineIdAndQtys;
            for (let lineItem of list) {
              this.soNumbers.push(lineItem.soNumber);
              this.soNumbers = Array.from(new Set(this.soNumbers))
              if (!existingList.find((data: any) => data.lineId === lineItem.lineId)) {
                this.lineIdAndQtys.push({
                  lineId: lineItem.lineId,
                  soNumber: lineItem.soNumber,
                  partNumber: lineItem.partNumber,
                  qty: lineItem.qty
                })
              }
            }
            this.soNumber = ''
          } else {
            this.toasterService.showToast(res?.message, 'error');
          }
          this.isLoading = false;
        },
        error: error => {
          this.isLoading = false;
          this.toasterService.showToast(error?.message, 'error');
        }
      })
    }

  }

  getSoLineIdList(soNumbers: any, lineIds: any) {
    let data = {
      soNumber: soNumbers,
      role: this.role,
      userName: this.userName
    }
    const subscription = this.gTapService.getSoLineIdList(data).subscribe({
      next: (res: any) => {
        this.lineIdAndQtys = []
        let list: any[] = res?.output || []
        list = list.filter(data => lineIds.includes(data.lineId));
        if(list.length) {
          for (let lineItem of list) {
            this.vendorAddress = lineItem?.vendorAddress || '';
            this.soNumbers.push(lineItem.soNumber);
            this.soNumbers = Array.from(new Set(this.soNumbers))
            this.lineIdAndQtys.push({
              lineId: lineItem.lineId,
              soNumber: lineItem.soNumber,
              partNumber: lineItem.partNumber,
              qty: lineItem.qty
            })
          }
        let tempArray:any[] = []
        list.forEach((e:any)=>{
          if(e?.vendorAddress && !tempArray.includes(e?.vendorAddress)){
            tempArray.push(e.vendorAddress)
          }
        })
        this.vendorAddressList = tempArray;
        this.filteredVendorAddressList = tempArray.slice();
        } else {
          this.toasterService.showToast('Data Not Available', 'error');
        }
        
      },
      error: error => {
        this.isLoading = false;
        this.toasterService.showToast(error?.message, 'error');
      }
    })

  }

  getLineId(lineId: string) {
   return  lineId.slice(-2);
  }

  getLineIdAndQtyList() {
    let list = [] ;
    for(let data of this.lineIdAndQtys) {
      list.push({lineId: data.lineId, qty: data.qty})
    }
    return list;
  }

  generateDC() {
    this.isLoading = true;
    let data: any = {
      "awpNo": this.awbNo ? this.awbNo.trim() : '',
      "type": "RETURNABLE",
      "logisticId": this.selectedCourier,
      "lineIdAndQtys": this.getLineIdAndQtyList(),
      "userName": this.userName,
      "role": this.role,
      "gstNo": "",
      "whGstNo": "",
      "soNumbers": this.soNumbers,
      "vendorAddress":this.vendorAddress
    }
    if (this.action !== 'Add') {
      data.dcNo = this.dcNo
    }
    const subscription = this.gTapService.generateDC(data).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        if (res['status']) {
          this.toasterService.showToast(res?.message, 'success');
          this.onConfirmEvent.emit(true);
        } else {
          this.toasterService.showToast(res?.message, 'error');
        }
      },
      error: error => {
        this.toasterService.showToast(error?.message, 'error');
        this.isLoading = false;
      }
    })
  }

  cancel() {
    this.onConfirmEvent.emit(false);
  }

  isShowTooltip(e: any) {
    return e.scrollWidth <= e.clientWidth;
  }

  addTag(event: any) {
    const input = event.target as HTMLInputElement;
    const value = input.value.trim();
    if (value) {
      this.tags.push(value);
      input.value = '';
    }
    event.preventDefault();
  }

  removeTag(lineId: string) {
    let soNumber = lineId.slice(0, -2);
    this.lineIdAndQtys = this.lineIdAndQtys.filter((t: any) => t.lineId !== lineId);
    if(!this.lineIdAndQtys.filter((data: any)=> {
      if(data.lineId.includes(soNumber)) {
        return true;
      } 
      return false;
    }).length) {
      this.soNumbers = this.soNumbers.filter((wo: any) => wo !== soNumber);
    }
  }

  allowOnlyNumbers(event: KeyboardEvent) {
    const charCode = event.charCode;
    if (charCode < 48 || charCode > 57) {
      event.preventDefault(); // Block non-numeric
    }
  }

  onPaste(event: ClipboardEvent) {
    event.preventDefault(); // Stop default paste
  
    const pastedText = event.clipboardData?.getData('text') || '';
    const numbersOnly = pastedText.replace(/[^0-9]/g, '');
  
    const input = event.target as HTMLInputElement;
    const current = input.value;
    const start = input.selectionStart || 0;
    const end = input.selectionEnd || 0;
  
    // Insert the cleaned text into the input at the cursor position
    this.soNumber = current.slice(0, start) + numbersOnly + current.slice(end);
  
    // Manually update input's value and cursor (optional)
    setTimeout(() => {
      input.selectionStart = input.selectionEnd = start + numbersOnly.length;
    });
  }

  allowAlphaNumeric(event: KeyboardEvent) {
    const pattern = /^[a-zA-Z0-9]$/;
    const inputChar = event.key;
    if (!pattern.test(inputChar)) {
      event.preventDefault();
    }
  }

  onPasteAWB(event: ClipboardEvent): void {
    event.preventDefault();

  const pastedText = event.clipboardData?.getData('text') || '';
  const sanitized = pastedText.replace(/[^a-zA-Z0-9]/g, '');

  const input = event.target as HTMLInputElement;
  const start = input.selectionStart || 0;
  const end = input.selectionEnd || 0;

  const currentValue = this.awbNo;
  const before = currentValue.substring(0, start);
  const after = currentValue.substring(end);

  // Insert sanitized paste content at the cursor position
  const newValue = before + sanitized + after;

  // Limit to 20 characters
  this.awbNo = newValue.substring(0, 20);
  }

  onSelectVendorAddress(value: string): void {
    this.vendorAddress = value;
  }

  openVendorPanel(): void {
    if (!this.filteredVendorAddressList?.length && this.vendorAddressList?.length) {
      this.filteredVendorAddressList = this.vendorAddressList.slice();
    }
    this.vendorAutoTrigger?.openPanel();
  }

  onVendorAddressChange(value: string): void {
    const v = (value || '').toLowerCase().trim();
    if (!v) {
      this.filteredVendorAddressList = this.vendorAddressList.slice();
      this.vendorAutoTrigger?.openPanel();
      return;
    }
    this.filteredVendorAddressList = this.vendorAddressList.filter(opt =>
      (opt || '').toLowerCase().includes(v)
    );
    this.vendorAutoTrigger?.openPanel();
  }
}
