import { NgModule } from '@angular/core';
import { FormsModule,ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { HighchartsChartModule } from 'highcharts-angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';

import { MultiSelectModule } from 'primeng/multiselect';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { InputTextModule } from 'primeng/inputtext';
import { LoaderModule } from 'src/app/shared/component/loader/loader.module';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { environment } from 'src/environments/environment';
import { FseDashboardRoutingModule } from './fse-dashboard-routing.module';
import { CaseCountComponent } from './case-count/case-count.component';
import { MatSelectModule } from '@angular/material/select';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { AgChartsAngularModule } from 'ag-charts-angular';
import { FseDashboardComponent } from './fse-dashboard.component';
import { OpenWoComponent } from './open-wo/open-wo.component';
import { AssignedWoComponent } from './assigned-wo/assigned-wo.component';
import { ClosedWoComponent } from './closed-wo/closed-wo.component';

export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};


@NgModule({
   imports: [
      CommonModule,
      FormsModule,
      FseDashboardRoutingModule,
      MatSelectModule,
      AgChartsAngularModule,
      DragDropModule,
      DialogModule,
      ButtonModule,
      DropdownModule,
      HighchartsChartModule,
      MultiSelectModule,
      NgxDaterangepickerMd.forRoot(),
      InputTextModule,
      LoaderModule,
      ReactiveFormsModule,
      NgbModule,
      TranslateModule.forRoot({ defaultLanguage: 'en',
        loader: {
          provide: TranslateLoader,
          useFactory: (createTranslateLoader),
          deps: [HttpClient]
        }
      })
    ],
    declarations: [
      FseDashboardComponent,
      CaseCountComponent,
      OpenWoComponent,
      AssignedWoComponent,
      ClosedWoComponent]
})
export class FseDashboardModule { }
