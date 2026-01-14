import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgbRatingModule} from '@ng-bootstrap/ng-bootstrap'; 
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule, HTTP_INTERCEPTORS  } from '@angular/common/http';
import { CoreModule } from './core/core.module';
import {DragDropModule} from '@angular/cdk/drag-drop';

import { NgxCaptchaModule } from 'ngx-captcha';

import { TableModule } from 'primeng/table';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { SliderModule } from 'primeng/slider';
import { DialogModule } from 'primeng/dialog';
import { MultiSelectModule } from 'primeng/multiselect';
import { ContextMenuModule } from 'primeng/contextmenu';
import { ButtonModule } from 'primeng/button';
import { ToastModule} from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { ProgressBarModule } from 'primeng/progressbar';
import { PaginatorModule } from 'primeng/paginator';

import { MatLegacySliderModule as MatSliderModule } from '@angular/material/legacy-slider';
import { AppRoutingModule } from './app-routing.module';
import { LayoutModule } from './layout/layout.module';
import { AposValidationModule } from './apos-validation/apos-validation.module';
import { RplGtapModule } from './rpl-gtap/rpl-gtap.module';
import { LoginModule } from './login/login.module';
import { ForgetPasswordModule } from './forget-password/forget-password.module';
import { AppComponent } from './app.component';
import { CheckinConfirmationComponent } from './checkin-confirmation/checkin-confirmation.component';
import { CheckoutConfirmationComponent } from './checkout-confirmation/checkout-confirmation.component';
import { RescheduleConfirmationComponent } from './reschedule-confirmation/reschedule-confirmation.component';
import { PaymentQuotationComponent } from './payment-quotation/payment-quotation.component';
import { AuditReportsModule } from './audit-reports/audit-reports.module';

import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { AuthInterceptor, ErrorInterceptor } from './core';
import { CustomerSurveyComponent } from './customer-survey/customer-survey.component';
import { SelectButtonModule } from 'primeng/selectbutton';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { LoaderModule } from './shared/component/loader/loader.module';
import { PageNotFoundComponent } from './page-not-found/page-not-found.component';
import { FseLocationComponent } from './fse-location/fse-location.component';
import { GoogleMapsModule } from '@angular/google-maps';
import { SafePipe } from './fse-location/safe.pipe';
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy.component';
import { environment } from 'src/environments/environment';
import { MatExpansionModule } from '@angular/material/expansion';
import { TimelineModule } from 'primeng/timeline';
import {MatButtonModule} from '@angular/material/button';

export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};


@NgModule({
  declarations: [
    AppComponent,
    CheckinConfirmationComponent,
    CheckoutConfirmationComponent,
    RescheduleConfirmationComponent,
    PaymentQuotationComponent,
    CustomerSurveyComponent,
    PageNotFoundComponent,
    FseLocationComponent,
    SafePipe,
    PrivacyPolicyComponent
  ],

  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    CoreModule,
    NgbModule,
    FormsModule,                    
    TableModule,
    ReactiveFormsModule,
    LayoutModule,
    RplGtapModule,
    AposValidationModule,
    LoginModule,
    DropdownModule,
    DragDropModule,
    CalendarModule,
		SliderModule,
		DialogModule,
		MultiSelectModule,
		ContextMenuModule,
		ButtonModule,
		ToastModule,
    InputTextModule,
    ProgressBarModule,
    PaginatorModule, 
    MatSliderModule,
    NgxCaptchaModule,
    HttpClientModule,
    ForgetPasswordModule,
    AuditReportsModule,
    SelectButtonModule,
    InputTextareaModule,
    NgbRatingModule,
    LoaderModule,
    GoogleMapsModule,
    MatExpansionModule,
    TimelineModule,
    MatButtonModule,
    TranslateModule.forRoot({ defaultLanguage: 'en',
      
      loader: {
        provide: TranslateLoader,
        useFactory: (createTranslateLoader),
        deps: [HttpClient]
      }
    })
    
  ],

  providers: [{ provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
  { provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
