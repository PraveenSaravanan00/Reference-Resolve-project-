import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbCarouselConfig } from '@ng-bootstrap/ng-bootstrap';
import { UntypedFormGroup, FormControl, Validators, UntypedFormBuilder } from '@angular/forms';
import { first } from 'rxjs/operators';
import { TranslateService } from '@ngx-translate/core';
import { Languages, app_config } from 'src/app/core/constants/constants';
import { AuthService, ToasterService } from '../core';
import { environment } from 'src/environments/environment';

@Component({
	//encapsulation: ViewEncapsulation.None,
	selector: 'app-login',
	templateUrl: './login.component.html',
	styleUrls: ['./login.component.scss'],
	providers: [NgbCarouselConfig]
})
export class LoginComponent implements OnInit {
	app_config: any = app_config;
	flagurlHost =  'assets/images/flags/';
	translateLanguages: any = [];
	loginForm!: UntypedFormGroup;
	fieldTextType!: boolean;
	isLoading = false;
	resData: any;
	isUsername: boolean = false;
	warmsg: string = '';
	origin = window.location.origin;
	installationURL = `${origin}/ResolveApp`
	siteKey: string = "6LcAEecfAAAAANQCpX_IZVYWx4KXZQ8BspPe0seJ";
	selectedLang: any;
	isNGSPUser:boolean = false;
	constructor(private router: Router,
		private formBuilder: UntypedFormBuilder,
		private route: ActivatedRoute,
		private authService: AuthService,
		private translateService: TranslateService,
		private toasterService: ToasterService) {
	}

	ngOnInit() {
		this.getLanguages();
		// this.translateService.use(this.selectedLang);
		if (this.origin.indexOf('resolve-prod.lenovo.com') > -1) this.Loadwarningmsr();
		if (this.origin.indexOf('resolve-qa.lenovo.com') > -1) this.siteKey = "6LcCeVwiAAAAAOommdJEjy4rGfLZDyKC8td1AUIB";
		this.isLoading = false;
		this.loginForm = this.formBuilder.group({
			username: ['', Validators.required],
			password: ['', Validators.required],
			recaptcha: ['', Validators.required]
		});

		this.route.queryParams.subscribe((res:any) => {
			console.log("res",res);
			if(res.wo && res.wo.length){
				this.isNGSPUser = true;
				this.authService.NGSPWorkOrderId = res
				// this.router.navigate(['home/ngsp-details'], { queryParams: res})
			}else{ }
		})
	}

	getTranslation(key: string) {
		return this.translateService.instant(key);
	  }

	// convenience getter for easy access to form fields
	get f() { return this.loginForm.controls; }

	loginUser() {
		this.isLoading = true;
		sessionStorage.clear();
		if(this.isNGSPUser){
			this.authService.ngspLogin(this.f.username.value, this.f.password.value).pipe(first())
			.subscribe(
				(data:any) => {
					if(data && data.message == "LoggedIn Successfully."){
						if(data && data.output){
	      					let tokenString = 'Resolve ' + data.output
          						sessionStorage.setItem('token', tokenString);
        				}
							this.router.navigate(['home/ngsp-details'], { queryParams: this.authService.NGSPWorkOrderId})
						}
					}, error => {
					this.isLoading = false;
					this.toasterService.showToast(error?.message, 'error');
				}
			);
		}else{
			this.authService.login(this.f.username.value, this.f.password.value, this.f.recaptcha.value).pipe(first())
			.subscribe(
				data => {
					if (data.status != false) {
						localStorage.setItem('isLoggedIn', "true");
						sessionStorage.setItem('isLoggedIn', "true");
						if(data?.output?.sessionFields) {
							sessionStorage.setItem('wo-saved-columns', data.output.sessionFields);
						}
						if(data?.output?.portalMasterData) {
							sessionStorage.setItem('master-data', JSON.stringify(data.output.portalMasterData));
						}
						const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
						const { output } = data;
						const { userAccessList, role, userName } = output;
						let url: any = null;
						if (output && userAccessList && userAccessList) {
							userAccessList.forEach((item: any) => {
								if (returnUrl.toLowerCase() === '/home/work-order/new') {
									
									url = url ? url : 'work-order/new';
								} else if (item.accessCode === "REINX") {
									url = url ? url : 'inbox';
								} else if (item.accessCode === "RECCINX") {
									url = url ? url : 'ciscoinbox';
								} else if (item.accessCode === "RERINX") {
									url = url ? url : 'rpl';
								} else if (item.accessCode === "RERBVP") {
									url = url ? url : 'report-issue-view';
								} else if (item.accessCode === "REISGRPT") {
									url = url ? url : 'consumption-import';
								} else if (item.accessCode === "REMID") {
									url = url ? url : 'manageid';
								} else if (item.accessCode === "REPAPOS") {
									url = url ? url : 'apos-validation';
								} else if (item.accessCode === "REGTAP") {
									url = url ? url : 'rpl-gtap';
								} else if (item.accessCode === "REGTAPDAB") {
									url = url ? url : 'gtap-dashboard';
								} else if (item.accessCode === "REVDMU") {
									url = url ? url : 'vendor-management';
								}  else if (item.accessCode === "REUSM") {
									url = url ? url : 'user-management';
								}
							});
						}
						this.router.navigate(['/home/' + url]);
						if (role === 'Vendor') {
							this.fseAutoAssignment(role, userName);
						}
					} else {
						this.isLoading = false;
						this.toasterService.showToast(data?.message, 'error');
					}
				}, error => {
					this.isLoading = false;
					this.toasterService.showToast(error?.message, 'error');
				}
			);
		}
	}

	ssologin() {
		window.location.href = 'https://stsus.lenovo.com/adfs/ls/IdpInitiatedSignOn.aspx?loginToRp=Resolve-UAT';
	}

	toggleFieldTextType() {
		this.fieldTextType = !this.fieldTextType;
	}

	forgetpwd() {
		if (this.f.username.value == "") {
			this.isUsername = true;
		} else {
			this.isUsername = false;
			this.isLoading = true;
			this.authService.forgetpwd(this.f.username.value)
				.pipe(first())
				.subscribe((data: any) => {
					this.resData = data;
					if (data.status) {
						this.isLoading = false;
						this.toasterService.showToast(this.resData.message, 'success');
					} else {
						this.toasterService.showToast(this.resData.message, 'error');
						this.isLoading = false;
					}
				})
		}
	}

	Loadwarningmsr() {
		this.authService.fetchWarMsg().pipe(first()).subscribe((data: any) => {
			if (data?.output?.downtime_msg[0]?.status == "true") {
				this.warmsg = data.output.downtime_msg[0].comments;
			}
		})
	}

	getLanguages() {
		this.authService.getLanguages().pipe(first()).subscribe((data: any) => {
			if(data.status) {
        		this.translateLanguages = data?.output.sort((a:any,b:any)=>a.name.localeCompare(b.name)) || [];        
				let language = localStorage.getItem('selectedLanguage') || 'en';
				this.translateService.use(language);
				if(language) {
					this.selectedLang = this.translateLanguages.find((data: any) => data.value === language);
				}
			}
		})
	}

	onChangeLanguage(value: any) {
		this.translateService.use(value);
		this.selectedLang = this.translateLanguages.find((data: any) => data.value === value);
		localStorage.setItem('selectedLanguage', value);
	}

	getSelectedFlagObj() {
		return this.translateLanguages.find((data: any) => data.value === this.selectedLang);
	}

	/**Get the work order count **/
	fseAutoAssignment(role: string, userName: string) {
		const payload = {
			userName: userName,
			role: role,
			timeZone: sessionStorage.getItem('timezone')
		}
		this.authService.fseAutoAssignment(payload).subscribe((res: any) => {
			// response
		})
	}

	navigate() {
		this.router.navigate(['/privacy-policy']);
	}

}

