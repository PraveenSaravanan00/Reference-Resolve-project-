import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatStepperModule } from '@angular/material/stepper';
import { MatExpansionModule } from '@angular/material/expansion';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';

import { Paginator, PaginatorModule } from 'primeng/paginator';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ReportTabRoutingModule } from './report-tab-routing.module';
import { ReportTabComponent } from './report-tab.component';
import { LoaderModule } from 'src/app/shared/component/loader/loader.module';
import { ReportDetailsComponent } from './report-details/report-details.component';

import { InboxModule } from 'src/app/inbox/inbox.module';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { environment } from 'src/environments/environment';

export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};

@NgModule({
  declarations: [
    ReportTabComponent,
    ReportDetailsComponent,
  ],
  imports: [
    InboxModule,
    CommonModule,
    ReportTabRoutingModule,
    TableModule,
    NgbModule,
    PaginatorModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    NgxDaterangepickerMd.forRoot(),
    FormsModule,
    ReactiveFormsModule,
    MatStepperModule,
    MatExpansionModule,
    LoaderModule,
    TranslateModule.forRoot({ defaultLanguage: 'en',
      loader: {
        provide: TranslateLoader,
        useFactory: (createTranslateLoader),
        deps: [HttpClient]
      }
    })
  ]
})
export class ReportTabModule { }
