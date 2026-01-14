import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ManageridService } from 'src/app/_services/managerid.service';
import swal from 'sweetalert2';

@Component({
  selector: 'app-sub-vendors',
  templateUrl: './sub-vendors.component.html',
  styleUrls: ['./sub-vendors.component.scss']
})
export class SubVendorsComponent implements OnInit {
  subvendorBox=false;
  isLoading: boolean = false;
  
  venTypeerror: boolean=false;
  vensysTypeerror: boolean=false;
  vendorsystype1:any='';
  vendorname:any='';
  vendorType1: any='';
  Role!: string | null;
  applisterror: boolean=false;
  list: any = [];
  show: boolean = false;
  approvevendordata:any;

 
  
  constructor(private managerIdService: ManageridService,private formBuilder: UntypedFormBuilder,private router: Router, private translateService: TranslateService) { }

  ngOnInit(): void {
    this.Role = sessionStorage.getItem("role");
    if (this.Role === 'Vendor') {
      this.show=true;

    }
    this.getAllApproverList();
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
  
  subvendorForm = this.formBuilder.group({
     
    city: ['', Validators.required],
    vendorType: ['', Validators.required],
    vendorsystype: ['', Validators.required],
     email: [
        '', Validators.compose([
          Validators.required,
        
          Validators.pattern('^[a-zA-Z0-9.-_]{1,}@[a-zA-Z.-]{2,}[.]{1}[a-zA-Z]{2,}')
        ])
      ]
  });
  searchvendorForm = this.formBuilder.group({
vendor:['',Validators.required]
  });
  vendorForm = this.formBuilder.group({
    vendorName: ['', [Validators.required]],
  });
  get t() {
    return this.searchvendorForm.controls;
  }
  get a() { 
    return this.subvendorForm.controls;
   }
   get v() {
    return this.vendorForm.controls;
  }
  vendor(){
    this.show=true;
  }
  async getSubVendorrFields(){
   this.isLoading=true;
  this.subvendorForm.reset();
   
    let dataset = {
      "vendorId": this.searchvendorForm.value.vendor
    }
    let data = await this.managerIdService.getSubVendorDetails(dataset);
    if(data.status == false){
     
      this.isLoading=false;
      this.subvendorBox = true;
      this.vendorsystype1='';
      this.vendorType1='';
 
    }else{
      this.isLoading=false;
      this.subvendorBox = false;
      swal.fire({
        icon: 'error',
        text: this.translateService.instant('Vendor Id already Exist...'),
        allowOutsideClick: false,
        allowEscapeKey: false,
      })
      this.searchvendorForm.reset();
      this.vendorsystype1='';
      this.vendorType1='';
     
    }
   
  
  }
  venType(event: any){
   
    if(event.target.value!=''){
      this.venTypeerror=false;
    }else{
      this.venTypeerror=true;
    }
  }
  vensysType(event: any){
   
    if(event.target.value!=''){
      this. vensysTypeerror=false;
    }else{
      this. vensysTypeerror=true;
    }
  }
  async addSubVendor(){
    this.isLoading=true;
    var role= sessionStorage.getItem("role");
    var username = sessionStorage.getItem("userName");
    if (role === 'Approver') {
      this.approvevendordata = {
        "city":this.subvendorForm.value.city,
        "createdBy":role,
        "emailId": this.subvendorForm.value.email,
        "subVendorId": this.searchvendorForm.value.vendor,
        "vendorIdStatus": 'active',
        "vendorSystemType": this.subvendorForm.value.vendorsystype,
        "vendorType": this.subvendorForm.value.vendorType,
        "vendorUserName": this.vendorForm.value.vendorName
      }
    } else {
      this.approvevendordata = {
        "city":this.subvendorForm.value.city,
        "createdBy":role,
        "emailId": this.subvendorForm.value.email,
        "subVendorId": this.searchvendorForm.value.vendor,
        "vendorIdStatus": 'active',
        "vendorSystemType": this.subvendorForm.value.vendorsystype,
        "vendorType": this.subvendorForm.value.vendorType,
        "vendorUserName": username
      }
    }
   
    let apiRes = await this.managerIdService.addSubVendor(this.approvevendordata);
    this.subvendorBox = false;
    this.isLoading = false;
    swal.fire({
      icon: 'success',
      text: this.translateService.instant('SubVendor Added successfully'),
      allowOutsideClick: false,
      allowEscapeKey: false,
    })
    
    this.subvendorForm.reset();
    this.searchvendorForm.reset();
    this.vendorForm.reset();
  this.vendorsystype1='';
  this.vendorType1='';
  this.vendorname='';
  if (this.Role === 'Vendor') {
    this.show=true;

  }else{
    this.show=false;
  }
 
    
  }
  applist(event: any){

    if (event.target.value != '') {
      this.applisterror = false;
    } else {
      this.applisterror = true;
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
}
   
 

