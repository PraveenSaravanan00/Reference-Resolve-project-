import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';


import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';

import { BulkReportComponent } from './bulk-report.component';
import { BulkReportRoutingModule } from './bulk-report-routing.module';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { environment } from 'src/environments/environment';

export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};


@NgModule({
  declarations: [BulkReportComponent],
  imports: [
    CommonModule,
    BulkReportRoutingModule,
    TableModule,
    NgbModule,
    DialogModule,
    ButtonModule,
    InputTextModule, 
    NgxDaterangepickerMd.forRoot(),
    FormsModule,
    ReactiveFormsModule,
    TranslateModule.forRoot({ defaultLanguage: 'en',
      loader: {
        provide: TranslateLoader,
        useFactory: (createTranslateLoader),
        deps: [HttpClient]
      }
    })
  ]
})
export class BulkReportModule { }
