import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectorRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/core';
import { forkJoin, Subscription } from 'rxjs';
import { MatAccordion } from '@angular/material/expansion';
import { Common } from 'src/app/core/constants/messages';
import { statusCode } from 'src/app/core/constants/constants';
import * as FileSaver from 'file-saver';
import { TranslateService } from '@ngx-translate/core';
import { WorkOrderService } from 'src/app/work-order/service';
import { error } from 'console';
import { GtapService } from 'src/app/_services/gtap.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { VendorService } from 'src/app/_services/vendor.service';

declare var kakao: any;

@Component({
  selector: 'app-add-update-vendor',
  templateUrl: './add-update-vendor.component.html',
  styleUrls: ['./add-update-vendor.component.scss']
})
export class AddUpdateVendorComponent {
  @Output() onBackEvent = new EventEmitter();
  @Input() selectedVendor: any;
  filterData: any;
  @Input() set setFilterData(val: any) {
    if(val)this.createMasterData(val);
  }

@Input() set setVendorList(val: any) {
  this.vendorList = [...new Set(val.map((v: any) => v.vendorName))];
}

@Input() set onAction(val: string) {
  this.action = val;
  if (val === 'Update' || val === 'View') {
    if(this.filterData.modules) {
      let feature = this.filterData.modules.find((module: any) => module.moduleName === this.selectedVendor.moduleName)?.features;
      this.featureOptions = [];
      for(let key in feature) {
        this.featureOptions.push({label: feature[key], value: key})
      }
    }

    if (val === 'View') {
      this.getVendorList(this.selectedVendor?.VendorID);
      this.vendorForm.disable({ emitEvent: false });
    } else if (this.action === 'Update') {
      this.getVendorList(this.selectedVendor?.VendorID);
        this.vendorForm.get('vendorId')?.disable({ emitEvent: false });        
    } else{
      this.vendorForm.enable({ emitEvent: false });
    }
  }
}

  action: string = 'Add';
  vendorForm: FormGroup;
  statusOptions = [
    { label: 'Active', value: 'Active' },
    { label: 'Inactive', value: 'Inactive' }
  ];
  moduleOptions: any[] = [];
  subModuleOptions: any[] = [];
  regionList: any[] = [];
  flowTypeList = [];
  roleList: any[] = [];
  countryList: any[] = [];
  featureOptions: any[] = [];

  selectedFeatures: string[] = [];
  protected subscriptions: Subscription[] = [];
  userName: string | null = sessionStorage.getItem('userName');
  timeZone: string | null = sessionStorage.getItem('timezone');
  role: string | null = sessionStorage.getItem("role");
  isLoading: boolean = false;
  isDetailPage: boolean = false;
  doaInfo: boolean = true;
  selecetedWoItem!: any;
  woDialog!: boolean;
  woItem: any = {};
  commonMessages: any = Common;
  statusCode: any = statusCode;
  products: any[] = [];
  @ViewChild(MatAccordion) accordion!: MatAccordion;
  fseJobDetails!: any;
  attachements: any[] = [];
  showAttachment = false;

  customerInfo = [{ id: 'firstName', label: 'First Name', value: '' },
  { id: 'lastName', label: 'Last Name', value: '' },
  { id: 'companyName', label: 'Company Name', value: '' },
  { id: 'customerPhone', label: 'Contact Number', value: '' },
  { id: 'bussinessPartnerNumber', label: 'Business Partner Number', value: '' },
  { id: 'customerEmail', label: 'Email', value: '' },
  { id: 'houseNumber', label: 'House Number', value: '' },
  { id: 'customerAddress1', label: 'Customer Address1', value: '' },
  { id: 'customerAddress2', label: 'Customer Address2', value: '' },
  { id: 'city', label: 'Customer City', value: '' },
  { id: 'region', label: 'Customer Region', value: '' },
  { id: 'countryId', label: 'Customer Country', value: '' },
  { id: 'postalCode', label: 'Customer Postal Code', value: '' }];

  machineInfo = [{ id: 'machineSerialNo', label: 'Serial No#', value: '' },
  { id: 'brand', label: 'Brand', value: '' },
  { id: 'mtm', label: 'MTM', value: '' },
  { id: 'productDescription', label: `Product Description`, value: '' },
  { id: 'machineType', label: 'Machine Type', value: '' },
  { id: 'repeatRepair', label: 'Repeat Repair', value: '' },
  { id: 'repeatCount', label: 'Repeat Frequency', value: '' },
  { id: 'premierSupport', label: 'Premier Support', value: '' },
  { id: 'pspdOffering', label: 'PSPD Offering', value: '' },
  { id: 'model', label: 'Model Name', value: '' },
  { id: 'warrantyStartDate', label: 'Warranty Start Date', value: '' },
  { id: 'warrantyEndDate', label: 'Warranty End Date', value: '' }];

  issuesInfo = [
    { id: 'caseNumber', label: 'Case Number', value: '' },
    { id: 'caseTitle', label: 'Case Title', value: '' },
    { id: 'barcode', label: 'Barcode', value: '' },
    { id: 'reason', label: `Reason`, value: '' },
  ];

  productsCols = [
    { field: 'workOrderLineId', header: 'Line Order', width: '10%' },
    { field: 'commodityId', header: 'Commodity ID', width: '10%' },
    { field: 'commodityGroupName', header: 'Commodity Group Name', width: '10%' },
    { field: 'requestPart', header: 'Part Number', width: '8%' },
    { field: 'quantity', header: 'Qty', width: '6%' },
    { field: 'productStatus', header: 'Status', width: '8%' },
    { field: 'barcode', header: 'Barcode', value: '' },
    { field: 'barcodeResult', header: 'Barcode Result' },
    { field: 'attachment', header: 'Attachments' },
  ];

  vendorList: any[] = [];

  filteredVendorList: any[] = [];
  vendorName: string = '';

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private gtapService: GtapService,
    private commonService: CommonService,
    private changeDetector: ChangeDetectorRef,
    private translateService: TranslateService,
    private vendorService: VendorService
  ) {

    this.vendorForm = this.fb.group({
      vendorName: ['', Validators.required],
      vendorId: ['', Validators.required],
      subVendorEmail: ['', [Validators.required, Validators.email]],
      address: ['', Validators.required],
      region: ['', Validators.required],
      country: ['', Validators.required],
      city: ['', Validators.required],
      module: ['', Validators.required],
      subModules: [[], Validators.required],
      vendorCcEmail: ['', Validators.email],
      flowType: ['', Validators.required],
      role: ['', Validators.required],
      vendorPhone: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.filteredVendorList = [...this.vendorList];
    if (this.router.url.includes('ready') || this.router.url.includes('gtap-report')) {
      this.showAttachment = true;
    }
    this.scrollToTop();
    this.selecetedWoItem = this.commonService.getData('workorderDetails');
    if (this.selecetedWoItem?.searchReqtype) {
      this.getDialogData(this.selecetedWoItem);
    }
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

  onModuleChange(event: any) {
    const selectedModule = this.moduleOptions.find(data => data.value === event.value);
    let features = selectedModule?.features ? Object.keys(selectedModule?.features) : []
    this.featureOptions = [];
    for(let feature of features) {
      this.featureOptions.push({label: selectedModule.features[feature], value: feature})
    }
    const subModulesObj = selectedModule?.subModules || {};
    this.subModuleOptions = Object.keys(subModulesObj).map(key => ({
      subModuleId: key,
      subModuleName: subModulesObj[key]
    }));
    this.subModuleOptions = this.subModuleOptions.map(subModule => ({
      label: subModule.subModuleName,
      value: subModule.subModuleName
    }));
  }

  getDialogData(value: any) {
    this.isLoading = true;
    const fseDataSet = {
      soNumber: value.soNumber ? value.soNumber : 'NA',
      role: this.role,
      userName: this.userName,
      timeZone: this.timeZone
    };
    this.gtapService.gtapWODetails(fseDataSet).subscribe(async (res: any) => {
      if (res['output']) {
        this.fseJobDetails = res['output'] ? res['output'] : [];
        this.products = res['output']['fseProduct'] ? res['output']['fseProduct'] : [];
        this.products = this.products.map(data => {
          if (data.attachment !== '' && data.attachment !== 'NA' && data.attachment !== null) {
            data.attachment = data.attachment.split(',');
          } else {
            data.attachment = []
          }
          return data;
        })
        this.attachements = res['output']?.attachement ? res['output'].attachement.split(',') : []
        this.setFseDetails();
      }
      this.isLoading = false;
      this.changeDetector.detectChanges();
    }, () => {
      this.isLoading = false;
    })
  }

  setFseDetails() {
    this.customerInfo.forEach((data, index) => {
      this.customerInfo[index].value = this.fseJobDetails[this.customerInfo[index]['id']] ? this.fseJobDetails[this.customerInfo[index]['id']] : 'NA'
    })
    this.machineInfo.forEach((data, index) => {
      this.machineInfo[index].value = this.fseJobDetails[this.machineInfo[index]['id']] ? this.fseJobDetails[this.machineInfo[index]['id']] : 'NA'
    })
    this.issuesInfo.forEach((data, index) => {
      this.issuesInfo[index].value = this.fseJobDetails[this.issuesInfo[index]['id']] ? this.fseJobDetails[this.issuesInfo[index]['id']] : 'NA'
    })
  }

  get isNonWarriorSelected(): boolean {
    return this.vendorForm.get('module')?.value === "2";
  }

  onSubmit() {
    if (this.vendorForm.invalid) {
      Object.keys(this.vendorForm.controls).forEach(field => {
        const control = this.vendorForm.get(field);
        control?.markAsTouched({ onlySelf: true });
      });
      return;
    }
    if(this.action === 'Add') {
      this.addUpdateVendor(true);
    } else if(this.action === 'Update') {
      this.addUpdateVendor(false);
    }
  }

  onFeatureToggle(event: any) {
  const value = event.target.value;
  if (event.target.checked) {
    if (!this.selectedFeatures.includes(value)) {
      this.selectedFeatures.push(value);
    }
  } else {
    this.selectedFeatures = this.selectedFeatures.filter(f => f !== value);
  }
}

  back(isBack: boolean = false) {    
    if(this.action === 'Add') this.router.navigate(['/home/vendor-management']);
    this.onBackEvent.emit(isBack);
  }

  getNewBarcodeImages(imageString: string) {
    return imageString ? imageString.split(',') : [];
  }

  hideDialog(data: boolean) {
    this.woDialog = false;
    this.woItem = {};
  }

  scrollToTop() {
    window.scroll(0, 0);
  }

  getFileName(url: string) {
    url = decodeURI(url);
    let name = url.split('/').pop();
    return name?.split('?')[0];
  }

  getAttachmentList(note: any) {
    return note['attachment'] ? note['attachment'].split(',') : [];
  }

  onVendorNameChange(value: string) {
    if (value) {
      this.filteredVendorList = this.vendorList.filter(v =>
        v.toLowerCase().includes(value.toLowerCase())
      );
    } else {
      this.filteredVendorList = [...this.vendorList];
    }
  }

  openVendorNamePanel() {
    this.filteredVendorList = [...this.vendorList];
  }

  onSelectVendorName(vendorName: string) {
    this.vendorName = vendorName;
    this.vendorForm.get('vendorName')?.setValue(vendorName);
  }

  allowOnlyNumbers(event: KeyboardEvent) {
    if (!/[0-9]/.test(event.key)) {
      event.preventDefault();
    }
  }

  addUpdateVendor(isAdd: boolean) {
    const vendorData = {
      ...this.vendorForm.value,
      ...this.selectedFeatures.reduce(
        (acc: any, curr: any) => ({ ...acc, [curr]: true }),
        {}
      ),
      ...this.featureOptions.reduce(
        (acc: any, curr: any) => {
          {
            if (!this.selectedFeatures.includes(curr.value)) {
              acc[curr.value] = false;
            }
            return acc;
          }
        }, {}),
      userName: this.userName,
    };
    if (isAdd) {
      Swal.fire({
        title: this.translateService.instant('Are you Sure?'),
        text: this.translateService.instant('Are you sure that you want to Add this record?'),
        icon: 'warning',
        confirmButtonColor: '#1D9BF0',
        cancelButtonColor: '#DD6B55',
        showCancelButton: true,
        confirmButtonText: this.translateService.instant("Yes"),
        cancelButtonText: this.translateService.instant("No")
      })
        .then(async (willDelete) => {
          if (willDelete.value) {
            this.isLoading = true;
            this.gtapService.createVendor(vendorData).subscribe({
              next: (res: any) => {
                this.isLoading = false;
                if (res['status']) {
                  this.isLoading = true;
                  Swal.fire({
                    text: this.translateService.instant('Added Successfully'),
                    icon: 'success',
                    confirmButtonColor: '#1D9BF0',
                  })
                  this.isLoading = false;
                  this.vendorForm.reset();
                  this.back();
                  this.selectedFeatures = [];
                  this.changeDetector.detectChanges();
                } else {
                  Swal.fire({
                    text: this.translateService.instant('Something Went Wrong'),
                    icon: 'error',
                    confirmButtonColor: '#1D9BF0',
                  })
                  this.isLoading = false;
                }
                this.isLoading = false;
              }
            });
          } else {
            this.isLoading = false;
          }
        }).catch((err: any) => {
          Swal.fire({
            text: this.translateService.instant('Something Went Wrong'),
            icon: 'error',
            confirmButtonColor: '#1D9BF0',
          })
          this.isLoading = false;
        })
    } else if (!isAdd) {
      Swal.fire({
        title: this.translateService.instant('Are you Sure?'),
        text: this.translateService.instant('Are you sure that you want to Update this record?'),
        icon: 'warning',
        confirmButtonColor: '#1D9BF0',
        cancelButtonColor: '#DD6B55',
        showCancelButton: true,
        confirmButtonText: this.translateService.instant("Yes"),
        cancelButtonText: this.translateService.instant("No")
      })
        .then(async (willDelete) => {
          if (willDelete.value) {
            this.isLoading = true;
            vendorData.vendorId = this.vendorForm.get('vendorId')?.value || '';
            this.gtapService.updateVendor(vendorData).subscribe({
              next: (res: any) => {
                this.isLoading = false;
                if (res['status']) {
                  this.isLoading = true;
                  Swal.fire({
                    text: this.translateService.instant('Updated Successfully'),
                    icon: 'success',
                    confirmButtonColor: '#1D9BF0',
                  })
                  this.isLoading = false;
                  this.vendorForm.reset();
                  this.back();
                  this.selectedFeatures = [];
                  this.changeDetector.detectChanges();
                } else {
                  Swal.fire({
                    text: this.translateService.instant('Something Went Wrong'),
                    icon: 'error',
                    confirmButtonColor: '#1D9BF0',
                  })
                }
                this.isLoading = false;
              }
            });
          } else {
            this.isLoading = false;
          }
        })
    }
  }

  getVendorList(id: any) {
    this.isLoading = true;
    this.gtapService.getVendorById(id).subscribe(async (res: any) => {
      this.isLoading = false;
      if (res['status']) {
        const moduleValue = res.module;
        if (moduleValue) {
          const selectedModule = this.moduleOptions.find(data => data.value === moduleValue);
          if (selectedModule) {
            const subModulesObj = selectedModule?.subModules || {};
            this.subModuleOptions = Object.keys(subModulesObj).map(key => ({
              subModuleId: key,
              subModuleName: subModulesObj[key]
            }));
            this.subModuleOptions = this.subModuleOptions.map(subModule => ({
              label: subModule.subModuleName,
              value: subModule.subModuleName
            }));
          }
        }

        if (res.subModules && typeof res.subModules === 'string') {
          res.subModules = [res.subModules];
        } else if (!res.subModules) {
          res.subModules = [];
        }
        this.vendorForm.patchValue(res);
        this.setFeatureFlagsFromResponse(res);
        this.changeDetector.detectChanges();
      }
    });
  }

  setFeatureFlagsFromResponse(vendorData: any) {
    this.selectedFeatures = [];
    const featureKeys = this.featureOptions.map(f => f.value);

    featureKeys.forEach(featureKey => {
      if (vendorData[featureKey] === true) {
        this.selectedFeatures.push(featureKey);
      }
    });
    this.changeDetector.detectChanges();
  }

  
  getFilterData() {
    const subscription = this.vendorService.getFilterData().subscribe({
      next: (res: any) => {
        this.createMasterData(res?.output || {});
      },
      error: () => {
      }
    })
    this.subscriptions.push(subscription);
  }

  createMasterData(val:any) {
        this.filterData = val;
    this.moduleOptions = val?.modules || [];
    this.regionList = this.filterData?.countryList || [];
    this.regionList = this.regionList.map((region: any) => {
      region.label = region.region;
      region.value = region.region;
    this.flowTypeList = this.filterData?.vendorFlowType || [];  
      return region;
    })
    this.regionList = Array.from(
      new Map(this.regionList.map(item => [item.value, item])).values()
    );
    this.moduleOptions = this.moduleOptions.map((module: any) => {
      module.label = module.moduleName;
      module.value = Number(module.moduleId);
      return module;
    });
    this.roleList = this.filterData?.role || [];
    this.countryList = this.filterData?.countryList || [];
    this.countryList = this.countryList.map((countryCode: any) => {
      countryCode.label = countryCode.countryCode;
      countryCode.value = countryCode.countryCode;
    this.flowTypeList = this.filterData?.vendorFlowType || [];  
      return countryCode;
    })
    this.countryList = Array.from(
      new Map(this.countryList.map(item => [item.value, item])).values()
    );
  }
}
