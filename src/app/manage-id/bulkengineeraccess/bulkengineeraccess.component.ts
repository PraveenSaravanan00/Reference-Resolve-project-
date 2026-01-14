import { Component, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Table } from 'primeng/table';
import { ManageridService } from 'src/app/_services/managerid.service';
import swal from 'sweetalert2';
import { Common } from 'src/app/core/constants/messages';
import { ToasterService } from 'src/app/core';
import { TranslateService } from '@ngx-translate/core';
import moment from 'moment';
import { SortEvent } from 'primeng/api';

@Component({
  selector: 'app-bulkengineeraccess',
  templateUrl: './bulkengineeraccess.component.html',
  styleUrls: ['./bulkengineeraccess.component.scss']
})
export class BulkengineeraccessComponent implements OnInit {
  commonMessages: any = Common;
  region: string | null = sessionStorage.getItem("region");
  approverId: any = sessionStorage.getItem("ApproverId");
  role: string | null = sessionStorage.getItem("role");
  status: string | null = sessionStorage.getItem("status");
  username: string | null = sessionStorage.getItem("userName");
  timeZone: any = sessionStorage.getItem("timezone");
    
  @ViewChild('dt1') dt1!: Table;
  isLoading: boolean = false;
  getManageIdReport: any = [];
  selectionuser: any;
  manager: any;
  approver: any;
  isSelectedArray: any = [];
  page = 1;
  manerror: boolean = false;
  apperror: boolean = false;
  accesscode: any = [];
  accesscoderesp: any = [];
  checkedIDs: any[]=[];
  checkedData: any[]=[];
  selection: any = [5, 10, 15, 20];
  selectedProducts4 = [];
  selected: any;
  selectedItemsList: any = [];
  isCheckBoxSelected: Boolean = false;
  disableApproveButton: boolean = false;
  isSelectedAll: boolean = false;
  remarks: any = '';
  disableSubmitButton: Boolean = false;
  list!: any[];
  applisterror: boolean = false;
  show: boolean = false;
  selectedRows:any=[];
  selectHeader:boolean=false;
  selectedBodyRows:any=[];
  accesscodearray:any=[];
  approvedata: { region: string | null; role: string | null; status: string | null; userName: any; vendorId: number; timeZone: string | null} | undefined;
  updatebulkeng!: any[];
  bulkengineerForm = this.formBuilder.group({
    managerId: ['', [Validators.required]],
    // approverId: ['', [Validators.required]],
    accessname: ['', [Validators.required]]
  });
  vendorForm = this.formBuilder.group({
    vendorName: ['', [Validators.required]],
  });
  constructor(private managerIdService: ManageridService, private modalService: NgbModal,
    private formBuilder: UntypedFormBuilder, private router: Router,
    private toasterService: ToasterService,
    private translateService: TranslateService) {

  }

  ngOnInit(): void {
    this.getAllApproverList();
    this.getAllApprover();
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

  get f() {
    return this.bulkengineerForm.controls;
  }
  get v() {
    return this.vendorForm.controls;
  }
  applyFilterGlobal($event: any, stringVal: string) {
    this.dt1.filterGlobal(($event.target as HTMLInputElement).value?.trim(), 'contains');
  }
  applyfilter($event: any, status: any, contains: any) {
    this.dt1.filter(($event.target as HTMLInputElement).value?.trim(), status, 'contains')
  }
  async getManageReport() {
    this.show = true;
    this.isLoading = true;
    this.approvedata = {
      region: this.region,
      role: this.role,
      status: this.status,
      userName: this.username,
      vendorId: 0,
      timeZone: this.timeZone,
  	}
    let apiRes = await this.managerIdService.getManageIdReport(this.approvedata);
    if (apiRes) {
      this.getManageIdReport = apiRes.output.userList;
      this.isLoading = false;
    }
  }

  async getAllManager() {
    let dataset = {
      region: sessionStorage.getItem("region"),
      role: this.role,
   }
   if(this.managerIdService.managerList.length) {
     this.manager = this.managerIdService.managerList;
     if(this.manager?.length &&  this.manager.length == 1) {
      this.bulkengineerForm.get('managerId')?.setValue(this.manager[0].managerUserName)
     }
   } else {
     let apiRes = await this.managerIdService.getAllManager(dataset);
     this.manager = apiRes?.output || [];
     if(this.manager?.length &&  this.manager.length == 1) {
      this.bulkengineerForm.get('managerId')?.setValue(this.manager[0].managerUserName)
     }
     this.managerIdService.managerList =apiRes?.output ? apiRes.output: [];
   }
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
  
  async requestType() {
    this.accesscode = [];
    let apiReq: any = {
      requestType: 'Application',
      role: this.role,
      region: sessionStorage.getItem("region"),
      userName: sessionStorage.getItem("userName")
    }
    if(this.managerIdService.accessCodeList.length) {
      this.accesscode = this.managerIdService.accessCodeList;
      this.accesscodearray = this.managerIdService.accessCodeList.length == 1 ? this.managerIdService.accessCodeList : []
    } else {
      let apiRes = await this.managerIdService.getRequestType(apiReq);
      this.accesscode = apiRes?.output?.listResponse || [];
      this.managerIdService.accessCodeList = apiRes?.output?.listResponse ? apiRes.output.listResponse: [];
      this.accesscodearray = this.managerIdService.accessCodeList.length == 1 ? this.managerIdService.accessCodeList : []
    }
  }
  async Approversubmit() {
    swal.fire({
      title: this.translateService.instant("Are you sure?"),
      text: this.translateService.instant("Are you sure that you want to Approve this record?"),
      icon: 'warning',
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: true,
      confirmButtonColor: '#2196F3',
      showCancelButton: true
    }).then(async (willDelete) => {
		if (willDelete.value) {
			this.isLoading=true;
			if(this.role==='Approver'){
  				this.selectedRows.forEach((value: any, index: any) => {
    			this.checkedIDs.push(value);
    			const selectedEngineer=value;
     			let approveData = {
      				accessCodeList: this.accesscodearray,
      				city: selectedEngineer.city,
      				contacNo: selectedEngineer.contactNumber,
      				country: selectedEngineer.country,
      				createdBy: this.username,
      				emailId: selectedEngineer.emailId,
      				engineerManageUserName: this.bulkengineerForm.value.managerId,
      				engineerVendorUserName: selectedEngineer.engineerVendorUserName,
      				fullName: selectedEngineer.fullName? selectedEngineer.fullName:'NA',
      				market: selectedEngineer.market,
      				profileImage: "NA",
      				region: selectedEngineer.region,
      				subVendorId: selectedEngineer.engineerSubvendorID,
      				techId: selectedEngineer.techId,
      				userName: selectedEngineer.userName
    			}
    			this.checkedData.push(approveData);
  			})
  			this.updatebulkeng = this.checkedData;   
		}else{
  		this.selectedRows.forEach((value:any, index:any) => {
    		this.checkedIDs.push(value);
    		const selectedEngineer=value;
			let approveData: any = {
	      		accessCodeList: this.accesscodearray,
	      		city: selectedEngineer.city,
	      		contacNo: selectedEngineer.contactNumber,
	      		country: selectedEngineer.country,
	      		createdBy: this.username,
	      		emailId: selectedEngineer.emailId,
	      		engineerManageUserName: this.bulkengineerForm.value.managerId,
	      		engineerVendorUserName: this.username,
	      		fullName: selectedEngineer.fullName? selectedEngineer.fullName:'NA',
	      		market: selectedEngineer.market,
	      		profileImage: "NA",
	      		region: selectedEngineer.region,
	      		subVendorId: selectedEngineer.engineerSubvendorID,
	      		techId: selectedEngineer.techId,
	      		userName: selectedEngineer.userName
    		}

    		this.checkedData.push(approveData);
  		})
  		this.updatebulkeng = this.checkedData;   
	}
          let apiRes = await this.managerIdService.updateBulkEng(this.updatebulkeng);
          this.isLoading = false;
          if (apiRes.status != false) {
          	this.toasterService.showToast(this.translateService.instant('All selected profile has been approved successfully. Account credentials has been sent to user Email ID'), 'success');
            this.getManageReport();
          	this.checkedData=[];
        	this.checkedIDs=[];
        	this.selectedRows=[];
        	this.accesscodearray=[]
        	this.selected
            this.bulkengineerForm.reset()
            this.bulkengineerForm.patchValue({
              managerId: '',
              approverId: ''
            })
          } else {
            this.isLoading = false;
            this.toasterService.showToast(apiRes.message ? apiRes.message : this.translateService.instant('Something Went Wrong'), this.translateService.instant('error'));
          }

        }
      });
  }

  selectRow(value:any,checkValue:any) {
    let first =this.dt1._first;
    let rows= this.dt1._rows;
    let pageIndex = first/rows+1;
    let oldData = this.selectedRows;
    let dataSelectedRows = this.getManageIdReport.filter((data:any,index:any)=>{
     if(index >=first && index<pageIndex*rows)
     {
       return data;
     }
     });
     if (checkValue) {
         this.selectedRows = dataSelectedRows;
         this.selectedBodyRows = this.selectedRows;
         let oldDataList = this.selectedRows.some((r:any)=> oldData.includes(r));
         if(oldDataList ==false){
          this.selectedRows.push(...oldData);
         
         }
     } else {
       this.selectedBodyRows=[];
       let selectRows = this.selectedRows;
       
         if(this.selectedRows.length>0)
         {
           this.selectedRows=[];
           dataSelectedRows.filter((ele:any)=>{
             const index = selectRows.findIndex((element:any) => {
               if (element.id === value.id) {
                 return true;
               }
             
               return false;
             });
             selectRows.splice(index, 1);
           }); 
   
   
            this.selectedRows.push(...selectRows);
         }
     }
   }
   
   pageChangeEvent(event:any)
   {
     
    let first =event.first;
    let rows= event.rows;
    let pageIndex = first/rows+1;
     
    let selectedUserList =this.getManageIdReport.filter((data:any,index:any)=>{
     if(index >=first && index<pageIndex*rows)
     {
       return data;
     }
     });
   
     let selectHeader = selectedUserList.some((r:any)=> this.selectedRows.includes(r));
     const filteredArray = this.selectedRows.filter((value:any) => selectedUserList.includes(value));
   
     this.selectHeader = (rows == filteredArray.length)?true:false;
     if(!this.selectHeader && this.getManageIdReport.length-rows == selectedUserList.length && filteredArray.length == selectedUserList.length)
     {
       this.selectHeader = true;
     }
     
   
   }
   
   tableCheckBox(value:any)
   {
      const found=  this.selectedRows.some((element:any)=>{
          if(element.id == value.id)
          {
            return true;
          }
          return false;
        });
   
        const bodyRowfound=  this.selectedBodyRows.some((element:any)=>{
         if(element.id == value.id)
         {
           return true;
         }
         return false;
       });
        if(found && !bodyRowfound)
        {
          this.selectedBodyRows.push(value);
        }
        else{
         const index = this.selectedBodyRows.findIndex((element:any) => {
           if (element.id === value.id) {
             return true;
           }
         
           return false;
         });
      
         this.selectedBodyRows.splice(index, 1);
        }
   
   
        let first =this.dt1._first;
        let rows= this.dt1._rows;
        let pageIndex = first/rows+1;
   
        this.selectHeader = (rows == this.selectedBodyRows.length)?true:false;
   	}
   
	async Reject() {
    if (this.remarks != '') {
      this.isLoading = true;

      swal.fire({
        title: this.translateService.instant("Are you sure?"),
        text: this.translateService.instant('Are you sure that you want to Delete this record?'),
        icon: 'warning',
        allowOutsideClick: false,
        allowEscapeKey: false,
        showConfirmButton: true,
        showCancelButton: true

      })
        .then(async (willDelete) => {
          if (willDelete.value) {
            this.modalService.dismissAll();
            this.isLoading = true;
            let dataSet;
            let approveData;
            this.selectedRows.forEach((value: any, index: any) => {
                this.checkedIDs.push(value);
                const selectedEngineer = value;
                approveData = {
                  emailId: selectedEngineer.emailId,
                  name: selectedEngineer.fullName,
                  reason: this.remarks,
                  userName: selectedEngineer.userName
                 }
                this.checkedData.push(approveData);
            });

            dataSet = this.checkedData;
            let apiRes = await this.managerIdService.removeBulkEng(dataSet);
            if (apiRes.status != false) {
              this.toasterService.showToast(this.translateService.instant('All selected profile has been rejected successfully.'), 'success');
              this.getManageReport();
              this.checkedIDs = [];
              this.checkedData = [];
              this.selectedRows=[];
              this.remarks = '';
              this.bulkengineerForm.reset()
              this.bulkengineerForm.patchValue({
                managerId: '',
                approverId: ''
              })
            }
          } else {
          	this.isLoading = false;
          }
        });

    } else {
      this.disableSubmitButton = true;
    }
  }
  showBasicDialog(content:any) {
    this.modalService.open(content, { size: 'xl' })

  }
  closeModalpopup() {
    this.modalService.dismissAll();
    this.remarks = '';
  }
  remarksres(event: any) {
    if (event.target.value.length != 0) {
      this.disableSubmitButton = false;
    }
    else {
      this.disableSubmitButton = true;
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
  
  applist(event:any){
    if(event.target.value!=''){
      this.applisterror = false;
    }else{
      this.applisterror = true;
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