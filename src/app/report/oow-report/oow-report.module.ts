import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { PaginatorModule } from 'primeng/paginator';

import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';

import { OowReportRoutingModule } from './oow-report-routing.module';
import { OowReportComponent } from './oow-report.component';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { environment } from 'src/environments/environment';

export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};

@NgModule({
  declarations: [
    OowReportComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    TableModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    TooltipModule,
    PaginatorModule,
    NgxDaterangepickerMd.forRoot(),
    OowReportRoutingModule,
    TranslateModule.forRoot({ defaultLanguage: 'en',
      loader: {
        provide: TranslateLoader,
        useFactory: (createTranslateLoader),
        deps: [HttpClient]
      }
    })
  ]
})
export class OowReportModule { }
