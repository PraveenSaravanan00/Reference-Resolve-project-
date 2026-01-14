import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { AuditReportsComponent } from './audit-reports.component';
import { CalendarModule } from 'primeng/calendar';
import { TableModule } from 'primeng/table';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { LoaderModule } from 'src/app/shared/component/loader/loader.module';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { TooltipModule } from 'primeng/tooltip';
import { environment } from 'src/environments/environment';

export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};

const routes: Routes = [
  {
    path:'',
    component: AuditReportsComponent
  }
];

@NgModule({
  declarations: [
    AuditReportsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    CalendarModule,
    TableModule,
    LoaderModule,
    TooltipModule,
    NgxDaterangepickerMd.forRoot(),    
    RouterModule.forChild(routes),
    TranslateModule.forRoot({ defaultLanguage: 'en',
      loader: {
        provide: TranslateLoader,
        useFactory: (createTranslateLoader),
        deps: [HttpClient]
      }
    })
  ],
  exports: [RouterModule]
})
export class AuditReportsModule { }