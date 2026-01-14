import { Component, OnInit } from '@angular/core';
import { formatDate } from '@angular/common';
import { AbstractControl, UntypedFormBuilder, FormControl, UntypedFormGroup } from '@angular/forms';
import * as moment from 'moment';

import { ModalDismissReasons, NgbModal, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import { LayoutService } from '../layout/layout.service';
import { DashboardService } from '../_services/dashboard.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  enableCountry: boolean =false;
  enableCity: boolean = false;
  enableVendor:boolean = false;
  displayModal!:boolean;
  value1!: string;
  cities: any;
  countries:any;
  regions:any;
  vendors:any;
  getdate: any = (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en'));
  getstartdate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  getenddate: any = formatDate(new Date(), 'yyyy-MM-dd', 'en');
  showCustomRangeLabel: any;
  selectedCities=[];
  ranges: any = {
    'Today': [moment(), moment()],
    'Yesterday': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
    'Last 7 Days': [moment().subtract(6, 'days'), moment()],
    'Last 30 Days': [moment().subtract(29, 'days'), moment()],
    'This Month': [moment().startOf('month'), moment().endOf('month')],
    'Last Month': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')]
  }
  regionsArray!: any[];
  countriesArray!: any[];
  citiesArray!: any[];
  vendorsArray!: any[];
  selectedRegion: any;
  selectedCountry: any;
  dashboardCaseCount: any;
  highChartsCaseType: any;
  countryCount:any;
  categoryCount:any;
  doaCount:any;
  doaDashboardCount: any;
  apiReqForServiceCompletion!: { city: string; country: string; fromDate: string; region: string; role: string; supportType: string; toDate: string; userName: string; };
  serviceCompValues: any;
  today: any = new Date();
  getMaxDate(): any {
    return formatDate(this.today.setDate(this.today.getDate()), 'yyyy-MM-dd', 'en');
  }
  closeResult = '';
  dashboardValues:any;
  public filterForm:UntypedFormGroup;
  isLoading:boolean = false;
  constructor(private modalService: NgbModal,
              public modalConfig: NgbModalConfig,
              public layoutservice: LayoutService,
              public _dashboard:DashboardService,
              private formBuilder: UntypedFormBuilder,
              private translateService: TranslateService) {
    modalConfig.backdrop=false;
    this.filterForm = this.formBuilder.group({
      calendar: '',
      region:'',
      country:'',
      city:'',
      vendor:''
    });
   }

  ngOnInit(): void {
    this.loadregion();
    //this.loadCities();
    this.dashboardData();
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

  onChange(date: any) {
    try {
      this.getstartdate = formatDate(date?.startDate, 'yyyy-MM-dd', 'en');
      this.getenddate = formatDate(date.endDate.subtract(1, 'day'), 'yyyy-MM-dd', 'en');

    } catch (e) {

    }
    // this.loadcontrychart();
  }

  showModalDialog(content: any){
    this.modalService.open(content, {ariaLabelledBy: 'modal-basic-title',
    windowClass: 'modalPopUpRight',
    size: 'lg',
    scrollable: true
  }).result.then((result) => {
      this.closeResult = `${this.translateService.instant('Closed with')}: ${result}`;
    }, (reason) => {
      this.closeResult = `${this.translateService.instant('Dismissed')} ${this.getDismissReason(reason)}`;
    });
  }
  
   getDismissReason(reason:any) : string{
    if (reason === ModalDismissReasons.ESC) {
      return this.translateService.instant('by pressing ESC');
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return this.translateService.instant('by clicking on a backdrop');
    } else {
      return `with: ${reason}`;
    }
  }

  changeRegion(e:any){
    const selectedVal=e.value;
    this.selectedRegion = e.value;
    this.selectedCountry = '';
  if(selectedVal!==''){
    this.enableCountry=true;
    this.loadCountries(e.value);
  }else{
    this.enableCountry=false;
    this.enableCity=false;
    this.enableVendor=false;
  }
  }
  changeCountry(e:any){
    const selectedVal=e.value.toLowerCase();
    this.selectedCountry = e.value;
  if(selectedVal!==''){
    this.enableCity=true;
    this.loadCities();
  }else{
    this.enableCity=false;
    this.enableVendor=false;
  }
  }
  changeCity(e:any){
    const selectedVal=e.value.toLowerCase();
  if(selectedVal!==''){
    this.enableVendor=true;
    this.loadVendors(e.value)

  }else{
    this.enableVendor=false;
  }
  }
  closeModal(){
    this.layoutservice.closeModal();
  }
  async loadregion(){
    this.regionsArray = [];
    // let apiReq = {
    //   userName:sessionStorage.getItem('userName')
    // }
    // let apiRes = await this._dashboard.getRegion(apiReq);
    this.regionsArray = JSON.parse(sessionStorage.getItem('regionList')!);
  }

  async loadCountries(region:any){
    this.countriesArray = [];
    let apiReq = {
      "region":region
    }
    let apiRes = await this._dashboard.getCountries(apiReq);
    this.countriesArray = apiRes.output.countries;
  }

  async loadCities(){
    this.citiesArray = [];
    let apiReq = {
      "country": this.selectedCountry,
      "region": this.selectedRegion,
    }
    let apiRes = await this._dashboard.getCities(apiReq);
    this.citiesArray = apiRes.output;
  }

  async loadVendors(city:string){
    this.vendorsArray = [];
    let apiReq = {
      "city": city
    }
    let apiRes = await this._dashboard.getVendors(apiReq);
    this.vendorsArray = apiRes.output;
  }
  clear(value:boolean){
    this.filterForm.reset({
      region:"",
      country:"",
      city:"",
      vendor:""
    });
    this.getdate = (formatDate(new Date(), 'yyyy-MM-dd', 'en') + '-' + formatDate(new Date(), 'yyyy-MM-dd', 'en'));
    this.getstartdate = formatDate(new Date(), 'yyyy-MM-dd', 'en');
    this.getenddate = formatDate(new Date(), 'yyyy-MM-dd', 'en');
    if(value){
      this.search(this.filterForm.value)
    }
  }

  async dashboardData(){
    let apiReq ={
      "city": "",
      "country": "",
      "fromDate": this.getstartdate,
      "region": "",
      "role": sessionStorage.getItem('role'),
      "supportType": "",
      "timeZone": "",
      "toDate":  this.getenddate,
      "userName": sessionStorage.getItem('userName'),
      "vendorName": "",
      "flowType": sessionStorage.getItem('flowTypeGlobal')
      }
      let apiSerReq ={
          "city": "",
          "country": "",
          "fromDate":  this.getstartdate,
          "region": "",
          "role": sessionStorage.getItem('role'),
          "supportType": "",
          "timeZone": sessionStorage.getItem('timezone'),
          "toDate": this.getenddate,
          "userName": sessionStorage.getItem('userName'),
          "vendorName": ""
        }
    this.isLoading = true;
    let apiRes = await this._dashboard.getDashboardData(apiReq);
    let apiSerRes = await this._dashboard.getServiceCompletionDrillDownData(apiSerReq);
    this.isLoading = false;
    this.dashboardValues = apiRes.output;
    this.serviceCompValues = apiSerRes.output;

    this.dashboardCaseCount = this.dashboardValues.dashboardCaseWiseResponse.output.caseStatusCount;
    this.doaDashboardCount = this.dashboardValues.doaResponseReportCount.output;

    this.highChartsCaseType = this.dashboardValues.dashBoardResponse.outPut?this.dashboardValues.dashBoardResponse.outPut:"";
    this.doaCount = this.dashboardValues.doaDashBoardResponse.output?this.dashboardValues.doaDashBoardResponse.output:"";

    this.countryCount = this.dashboardValues.dashBoardDaoCountResponse.output?this.dashboardValues.dashBoardDaoCountResponse.output:"";
    this.categoryCount = this.dashboardValues.subCategoryCountResponse.output?this.dashboardValues.subCategoryCountResponse.output:"";
    this.apiReqForServiceCompletion = ""?this.serviceCompValues:"null";
  }

  async search(formData : any){
    this.modalService.dismissAll();
    this.isLoading = true;
    let apiReq = {
      "city": formData.city,
      "country":formData.country,
      "fromDate": this.getstartdate,
      "region":formData.region,
      "role": sessionStorage.getItem('role'),
      "supportType": "",
      "toDate": this.getenddate,
      "userName": sessionStorage.getItem('userName'),
      "vendorName": formData.vendor,
      "flowType": sessionStorage.getItem('flowTypeGlobal')
    }
    let apiSerReq ={
      "city": formData.city,
      "country":formData.country,
      "fromDate": this.getstartdate,
      "region": formData.region,
      "role":  sessionStorage.getItem('role'),
      "supportType": "",
      "timeZone": "+5:30",
      "toDate":this.getenddate,
      "userName": sessionStorage.getItem('userName'),
      "vendorName": formData.vendor
    }
    let apiRes = await this._dashboard.getDashboardData(apiReq);
    let apiSerRes = await this._dashboard.getServiceCompletionDrillDownData(apiSerReq);
    this.isLoading = false;
    this.dashboardValues = apiRes.output;
    this.serviceCompValues = apiSerRes.output;

    this.dashboardCaseCount = this.dashboardValues.dashboardCaseWiseResponse.output.caseStatusCount;
    this.doaDashboardCount = this.dashboardValues.doaResponseReportCount.output;

    this.highChartsCaseType = this.dashboardValues.dashBoardResponse.outPut?this.dashboardValues.dashBoardResponse.outPut:"";
    this.doaCount = this.dashboardValues.doaDashBoardResponse.output?this.dashboardValues.doaDashBoardResponse.output:"";

    this.countryCount = this.dashboardValues.dashBoardDaoCountResponse.output?this.dashboardValues.dashBoardDaoCountResponse.output:"";
    this.categoryCount =this.dashboardValues.subCategoryCountResponse.output?this.dashboardValues.subCategoryCountResponse.output:"";
    this.apiReqForServiceCompletion = this.serviceCompValues?this.serviceCompValues:"null";
  }

  ngOnDestroy(): void {
    this.modalService.dismissAll();
  }
}
