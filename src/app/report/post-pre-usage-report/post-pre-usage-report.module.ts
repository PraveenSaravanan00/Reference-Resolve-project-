import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PostPreUsageReportRoutingModule } from './post-pre-usage-report-routing.module';
import { TableModule } from 'primeng/table';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { PostPreUsageReportComponent } from './post-pre-usage-report.component';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { FormsModule, ReactiveFormsModule} from '@angular/forms';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { InputTextModule } from 'primeng/inputtext';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { environment } from 'src/environments/environment';

export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};


@NgModule({
  declarations: [PostPreUsageReportComponent],
  imports: [
    CommonModule,
    PostPreUsageReportRoutingModule,
    TableModule,
    NgbModule,
    DialogModule,
    ButtonModule,
    NgxDaterangepickerMd.forRoot(),
    FormsModule,
    InputTextModule,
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
export class PostPreUsageReportModule { }
