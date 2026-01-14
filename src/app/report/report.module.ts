import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ReportRoutingModule } from './report-routing.module';
import { ReportComponent } from './report.component';

import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';


import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';

import { ReportTabModule } from './report-tab/report-tab.module';
import { ActiveUserReportModule } from './active-user-report/active-user-report.module';
import { PostPreUsageReportModule } from './post-pre-usage-report/post-pre-usage-report.module';
import { PaginatorModule } from 'primeng/paginator';
import { BulkReportModule } from './bulk-report/bulk-report.module';
import { DoaReportModule } from './doa-report/doa-report.module';
import { RtvReportModule } from './rtv-report/rtv-report.module';
import { ReturnpartstatusModule } from './returnpartstatus/returnpartstatus.module';
import { EmeaIbmActiveUserReportModule } from './emea-ibm-active-user-report/emea-ibm-active-user-report.module';
import { RplReportModule } from './rpl-report/rpl-report.module';
import { PosReportComponent } from './pos-report/pos-report.component';
import { SbomReportComponent } from './sbom-report/sbom-report.component';
import { CustomerSurveyReportComponent } from './customer-survey-report/customer-survey-report.component';
import { AposReportComponent } from './apos-report/apos-report.component';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { environment } from 'src/environments/environment';
import { IsgInboxModule } from '../isg-inbox/isg-inbox.module';
import { GtapReportComponent } from './gtap-report/gtap-report.component';
import { MatSelectModule } from '@angular/material/select';
import { RplGtapModule } from '../rpl-gtap/rpl-gtap.module';

export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};

@NgModule({
  declarations: [
    ReportComponent,
    PosReportComponent,
    SbomReportComponent,
    CustomerSurveyReportComponent,
    AposReportComponent,
    GtapReportComponent
  ],
  imports: [
    CommonModule,
    ReportRoutingModule,
    NgbModule,
    
    TableModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    TooltipModule,
    NgxDaterangepickerMd.forRoot(),
    FormsModule,
    ReactiveFormsModule,
    ReportTabModule,
    ActiveUserReportModule,
    PostPreUsageReportModule,
    PaginatorModule,
    BulkReportModule,
    DoaReportModule,
    RtvReportModule,
    ReturnpartstatusModule,
    EmeaIbmActiveUserReportModule,
    IsgInboxModule,
    RplReportModule,
    MatSelectModule,
    RplGtapModule,
    TranslateModule.forRoot({ defaultLanguage: 'en',
      loader: {
        provide: TranslateLoader,
        useFactory: (createTranslateLoader),
        deps: [HttpClient]
      }
    })
  ]
})
export class ReportModule { }
