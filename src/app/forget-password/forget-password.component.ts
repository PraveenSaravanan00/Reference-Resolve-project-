import { Component, OnInit } from '@angular/core';
import { NgbCarouselConfig } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup, FormControl, Validators, UntypedFormBuilder, AbstractControl } from '@angular/forms';
import Validation from './validation';
import { InboxService } from '../_services/inbox.service';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AuthService, EncryptDecryptService, ToasterService } from '../core';
import { app_config } from 'src/app/core/constants/constants';
import { first } from 'rxjs';

@Component({
  selector: 'app-forget-password',
  templateUrl: './forget-password.component.html',
  styleUrls: ['./forget-password.component.scss'],
  providers: [NgbCarouselConfig]
})
export class ForgetPasswordComponent implements OnInit {
  app_config: any = app_config;
  submitted = false;
  fieldTextType!: boolean;
  fieldTextTypepass!: boolean;
  otp: any;
  username: any;
  password!: string;
  update: any;
  isLoading: boolean = false;
  flagurlHost =  'assets/images/flags/';
	translateLanguages: any = [];
  selectedLang: any;

  constructor(
    private formBuilder: UntypedFormBuilder,
    private inboxService: InboxService,
    public router: Router,
    private translateService: TranslateService,
    private encryptDecryptService: EncryptDecryptService,
    private toasterService: ToasterService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.getLanguages();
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
  
  toggleFieldTextType() {
    this.fieldTextType = !this.fieldTextType;
  }
  toggleFieldTextTypepass() {
    this.fieldTextTypepass = !this.fieldTextTypepass;
  }
  form = this.formBuilder.group(
    {
      otp: ['', [Validators.required]],
      password: [
        '', Validators.compose([
          Validators.required,
          Validators.minLength(6),
          Validators.maxLength(40),
          Validators.pattern('(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[$@$!%*?&])[A-Za-z\d$@$!%*?&].{6,}')
        ])

      ],
      confirmPassword: ['', [Validators.required]],

    },
    {
      validators: [Validation.match('password', 'confirmPassword')]
    }
  );
  get f() {
    return this.form.controls;
  }

  async submit() {
    if (this.form.valid) {
      this.isLoading = true;
      var updateurl = '' + this.inboxService.endPoint + '/ResolveAp/updatePasswordPortal';
      let p = this.encryptDecryptService.encryptCBC(this.form.value.password);
      (await this.inboxService.postApi(updateurl, { otp: this.form.value.otp, password: p })).subscribe(data => {
        this.update = data;
        this.isLoading = false;
        if (data.status) {
		  this.toasterService.showToast(data.message, 'success');
		  this.router.navigate(['/login']);
        }
      }, (err) => {
        if (err.status === 400) {
          this.form.reset();
          this.toasterService.showToast(err?.error, 'error');
          this.isLoading = false;
        }
      })
    }
  }

}