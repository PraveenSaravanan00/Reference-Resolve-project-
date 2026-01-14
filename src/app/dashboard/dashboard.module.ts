import { DashboardRoutingModule } from './dashboard-routing.module';
import { NgModule } from '@angular/core';
import { FormsModule,ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { HighchartsChartModule } from 'highcharts-angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';

import { DashboardComponent } from './dashboard.component';
import { DashboardCountComponent } from './dashboard-count/dashboard-count.component';
import { HighchartDoaComponent } from './highchart-doa/highchart-doa.component';
import { HighchartCasetypeComponent } from './highchart-casetype/highchart-casetype.component';
import { PiechartCategoryComponent } from './piechart-category/piechart-category.component';
import { PiechartCountryComponent } from './piechart-country/piechart-country.component';
import { MultiSelectModule } from 'primeng/multiselect';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { InputTextModule } from 'primeng/inputtext';
import { ServiceCompletionComponent } from './service-completion/service-completion.component';
import { LoaderModule } from 'src/app/shared/component/loader/loader.module';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { environment } from 'src/environments/environment';

export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};

@NgModule({
  declarations: [
    DashboardComponent,
    DashboardCountComponent,
    HighchartDoaComponent,
    HighchartCasetypeComponent,
    PiechartCategoryComponent,
    PiechartCountryComponent,
    ServiceCompletionComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    DialogModule,
    ButtonModule,
    DropdownModule,
    DashboardRoutingModule,
    HighchartsChartModule,
    MultiSelectModule,
    NgxDaterangepickerMd.forRoot(),
    NgbModule,
    InputTextModule,
    ReactiveFormsModule,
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
export class DashboardModule { }
