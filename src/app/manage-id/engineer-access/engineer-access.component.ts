import { Table } from 'primeng/table';
import { Component, OnInit, ViewChild } from '@angular/core';
import { ManageridService } from 'src/app/_services/managerid.service';
import { UntypedFormBuilder, FormGroup, Validators } from '@angular/forms';
import swal from 'sweetalert2';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';
import { Common } from 'src/app/core/constants/messages';
import { ToasterService } from 'src/app/core';
import { TranslateService } from '@ngx-translate/core';
import moment from 'moment';
import { SortEvent } from 'primeng/api';

@Component({
  selector: 'app-engineer-access',
  templateUrl: './engineer-access.component.html',
  styleUrls: ['./engineer-access.component.scss']
})
export class EngineerAccessComponent implements OnInit {
  commonMessages: any = Common;
  displayBasic: boolean = false;
  closeResult = '';

  @ViewChild('dt1') dt1!: Table;
  isLoading: boolean = false;
  getManageIdReport: any;
  engineerfullname: any;
  manager: any;
  approver: any;
  fullname: any;
  emailid: any;
  vendorId: any;
  manid: any = '';
  market: any;
  region: any;
  country: any;
  city: any;
  isLoading_popup: boolean = false;
  vendorName: any;
  requestedOn: any;
  username: any;
  search: any;
  accesscode!: any[];
  updateeng: any;
  engineerVendorUserName: any;
  accesscoderesp: any = [];
  managername: boolean = false;
  approvername: boolean = false;
  disableReasonButton: Boolean = true;
  reason: any = '';
  isHide: boolean = true;
  accesscodearray: any[] = [];
  manerror: boolean = false;
  apperror: boolean = false;
  list: any = [];
  applisterror: boolean = false;
  show: boolean = false;
  Role: any = '';
  vendor: boolean = false;
  approvedata: any;
  getList: any[] = [];
  updatedata!: { accessCodeList: { accessCode: any; }[]; city: any; contacNo: any; country: any; createdBy: string | null; emailId: any; engineerManageUserName: any; engineerVendorUserName: any; fullName: any; market: any; profileImage: string; region: any; subVendorId: any; techId: any; userName: any; };
  engineerForm = this.formBuilder.group({
    fullName: ['', [Validators.required]],
    managerId: ['', [Validators.required]],
    techId: ['', [Validators.required]],
    accessname: ['', [Validators.required]],
    contactNo: ['', [Validators.required]]
  });
  vendorForm = this.formBuilder.group({
    vendorName: ['', [Validators.required]],
  });

  constructor(private managerIdService: ManageridService, private modalService: NgbModal,
    private formBuilder: UntypedFormBuilder, private router: Router, private toasterService: ToasterService,
    private translateService: TranslateService) {
  }

  ngOnInit(): void {
    this.Role = sessionStorage.getItem("role");
    this.getAllApprover();
    this.getAllApproverList();
    this.getAllManager();
    this.requestType();
    this.getManageReport();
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
  

  showBasicDialog(content:any, fullName: any, region: any, country: any, market: any, city: any, emailId: any, vendorName: any, engineerSubvendorID: any, requestedOn: any, contactNumber: any, username: any, techId: any, engineerVendorUserName: any) {
    this.modalService.open(content, { size: 'xl' })
    this.displayBasic = true;
    this.region = region;
    this.country = country;
    this.market = market;
    this.city = city;
    this.emailid = emailId;
    this.vendorName = vendorName
    this.vendorId = engineerSubvendorID;
    this.requestedOn = requestedOn;
    // this.contactNo = contactNumber;
    this.username = username;
    // this.techid = techId
    this.engineerVendorUserName = engineerVendorUserName;
    this.searchUser();
    this.engineerForm.patchValue({
      contactNo: contactNumber,
      fullName: fullName,
      techId: techId,
      managerId: '',
      approverId: ''
    })
    this.accesscodearray = this.accesscodearray;
    if(this.manager?.length &&  this.manager.length == 1) {
      this.engineerForm.get('managerId')?.setValue(this.manager[0].managerUserName)
     }
  }
  
  applyFilterGlobal($event: any, stringVal: string) {
    this.dt1.filterGlobal(($event.target as HTMLInputElement).value?.trim(), 'contains');
  }
  
  applyfilter($event: any, status: any, contains: any) {
    this.dt1.filter(($event.target as HTMLInputElement).value?.trim(), status, 'contains')
  }
  
  get t() {
    return this.engineerForm.controls;
  }
  
  get v() {
    return this.vendorForm.controls;
  }
  
  async getManageReport() {
    this.show = true;
    this.isLoading = true;
    var Region = sessionStorage.getItem("region");
    var ApproverId = sessionStorage.getItem("ApproverId");
    var Role = sessionStorage.getItem("role");
    var status = sessionStorage.getItem("status");
    var username = sessionStorage.getItem("userName");
    this.approvedata = {
        region: Region,
        role: Role,
        status: status,
        userName: username,
        vendorId: 0,
        timeZone: sessionStorage.getItem('timezone')
      }
    let apiRes = await this.managerIdService.getManageIdReport(this.approvedata);
    if (apiRes) {
      this.getManageIdReport = apiRes.output.userList;
      this.getList = apiRes.output.userList;
      this.isLoading = false;
    }
  }
  
  man(event: any) {
    if (event.target.value != '') {
      this.manerror = false;
    } else {
      this.manerror = true;
    }
  }
  
  app(event: any) {
    if (event.target.value != '') {
      this.apperror = false;
    } else {
      this.apperror = true;
    }
  }
  
  applist(event: any) {
    if (event.target.value != '') {
      this.applisterror = false;
    } else {
      this.applisterror = true;
    }
  }
  
  async getAllManager() {
    let dataset = {
     	region: sessionStorage.getItem("region"),
       role: this.Role
    }
    if(this.managerIdService.managerList.length) {
      this.manager = this.managerIdService.managerList;
    } else {
      let apiRes = await this.managerIdService.getAllManager(dataset);
      this.manager = apiRes?.output || [];
      this.managerIdService.managerList =apiRes?.output ? apiRes.output: [];
    }
    if (this.manager) this.sortByName(this.manager);
  }
  async getAllApprover() {
    let dataset = {
      region: sessionStorage.getItem("region")
    }
    if(this.managerIdService.approverList.length) {
      this.approver = this.managerIdService.allApproverList;
    } else {
      let apiRes = await this.managerIdService.getAllApprover(dataset);
      this.approver = apiRes.output;
      this.managerIdService.allApproverList =apiRes?.output ? apiRes.output: [];
    }
  }
  
  async searchUser() {
    this.isLoading_popup = true;
    let dataset = {
      emailId: this.emailid,
      name: this.engineerForm.value.fullName,
      userName: this.username
    }
    let apiRes = await this.managerIdService.searchUser(dataset);
    this.isLoading_popup = false;
    this.search = apiRes.output;
  }

  async upadateeng() {
    this.isLoading_popup = true;
    let createdBy = sessionStorage.getItem('userName')
    if (this.Role === 'Approver') {
      this.updatedata = {
        accessCodeList: this.accesscodearray,
        city: this.city,
        contacNo: this.engineerForm.value.contactNo,
        country: this.country,
        createdBy: createdBy,
        emailId: this.emailid,
        engineerManageUserName: this.engineerForm.value.managerId,
        engineerVendorUserName: this.engineerVendorUserName,
        fullName: this.engineerForm.value.fullName,
        market: this.market,
        profileImage: "NA",
        region: this.region,
        subVendorId: this.vendorId,
        techId: this.engineerForm.value.techId,
        userName: this.username
      }
    } else {
      this.updatedata = {
        accessCodeList: this.accesscodearray,
        city: this.city,
        contacNo: this.engineerForm.value.contactNo,
        country: this.country,
        createdBy: createdBy,
        emailId: this.emailid,
        engineerManageUserName: this.engineerForm.value.managerId,
        engineerVendorUserName:  createdBy,
        fullName: this.engineerForm.value.fullName,
        market: this.market,
        profileImage: "NA",
        region: this.region,
        subVendorId: this.vendorId,
        techId: this.engineerForm.value.techId,
        userName: this.username
      }
    }

    let apiRes = await this.managerIdService.updateEng(this.updatedata);
    this.updateeng = apiRes;
    this.isLoading = false;
    if (this.updateeng.status == true) {
      this.isLoading_popup = false;
      this.toasterService.showToast(this.updateeng.message, 'success');
      this.close();
      this.getManageReport();
    } else {
      this.isLoading = false;
      this.toasterService.showToast(this.updateeng.message ? this.updateeng.message : this.translateService.instant('Something Went Wrong'), this.translateService.instant('error'));
    }
  }
  
  close() {
    this.modalService.dismissAll();
    this.engineerForm.reset();
    this.isHide = true;
    this.reason = '';
    this.accesscodearray=[]
  }
  
  async deleteeng() {
    this.isHide = false;
    if (this.reason != '') {
      swal.fire({
        title: this.translateService.instant("Are you sure?"),
        text: this.translateService.instant("Once deleted, you will not be able to recover this user record!"),
        icon: 'warning',
        showConfirmButton: true,
        showCancelButton: true,
        allowOutsideClick: false,
        allowEscapeKey: false,
      }).then(async (willDelete) => {
          if (willDelete.value) {
            this.modalService.dismissAll();
            this.isLoading = true;
            let dataset = {
              emailId: this.emailid,
              name: this.engineerForm.value.fullName,
              userName: this.username,
              reason: this.reason,
            }
            let apiRes = await this.managerIdService.deleteEng(dataset);

            if (apiRes.status === true) {
              this.isLoading_popup = false;
              this.toasterService.showToast(this.translateService.instant('Deleted Successfully'), 'success');
              this.close();
              this.getManageReport();
            }
          }
        })
    } else {
      this.disableReasonButton = true;
    }
  }
  
  reasonres(event: any) {
    if (this.reason !== '') {
      this.disableReasonButton = false;
    }
    else {
      this.disableReasonButton = true;
    }
  }

  async requestType() {
    this.accesscode = [];
    let apiReq: any = {
      requestType: 'Application',
      role: this.Role,
      region: sessionStorage.getItem("region"),
      userName: sessionStorage.getItem("userName")
    }
    if(this.managerIdService.accessCodeList.length) {
      this.accesscodearray = this.managerIdService.accessCodeList.length == 1 ? this.managerIdService.accessCodeList : []
      this.accesscode =  this.managerIdService.accessCodeList;
    } else {
      let apiRes = await this.managerIdService.getRequestType(apiReq);
      this.accesscode = apiRes?.output?.listResponse || [];
      this.managerIdService.accessCodeList = apiRes?.output?.listResponse ? apiRes.output.listResponse: [];
      this.accesscodearray = this.managerIdService.accessCodeList.length == 1 ? this.managerIdService.accessCodeList : []
    }
  }
  
  async getAllApproverList() {
    this.list = [];
    let apiReq = {
      region: sessionStorage.getItem('region')
    }
    if(this.managerIdService.approverList.length) {
      this.list = this.managerIdService.approverList;
    } else {
      let apiRes = await this.managerIdService.getAllApproverList(apiReq);
      this.list = apiRes.output;
      this.managerIdService.approverList =apiRes?.output ? apiRes.output: [];
    }
  }

  sortByName(manager: Array<any>) {
    manager.sort((a, b) => {
      const nameA = a.managerName.toUpperCase().trim();
      const nameB = b.managerName.toUpperCase().trim();
      return (nameA < nameB) ? -1 : ((nameA > nameB) ? 1 : 0);
    });
  }

  restrictTypeChars(event: any) {
    const charCode = event.charCode;
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }

  customSort(event: SortEvent) {
      event.data?.sort((data1, data2) => {
        if (event.field === 'requestedOn') {
          data1 = { ...data1, [event.field]: data1[event.field].replace('.', ':') };
          data2 = { ...data2, [event.field]: data2[event.field].replace('.', ':') }
          let value1 = moment(data1[event.field]);
          let value2 = moment(data2[event.field]);
          let result = null;
  
          if (value1 == null && value2 != null)
            result = -1;
          else if (value1 != null && value2 == null)
            result = 1;
          else if (value1 == null && value2 == null)
            result = 0;
          else
            result = moment(value1).isBefore(value2) ? -1 : (moment(value1).isAfter(value2)) ? 1 : 0;
  
          return (event.order! * result);
        } else {
          let value1 = data1[event.field!];
          let value2 = data2[event.field!];
          let result = null;
  
          if (value1 == null && value2 != null)
            result = -1;
          else if (value1 != null && value2 == null)
            result = 1;
          else if (value1 == null && value2 == null)
            result = 0;
          else if (typeof value1 === 'string' && typeof value2 === 'string')
            result = value1.localeCompare(value2);
          else
            result = (value1 < value2) ? -1 : (value1 > value2) ? 1 : 0;
  
          return (event.order! * result);
        }
      });
    }

}
