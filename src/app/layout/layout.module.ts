import { ReportModule } from './../report/report.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FooterModule } from './footer/footer.module';
import { HeaderModule } from './header/header.module';
import { SideNavModule } from './side-nav/side-nav.module';
import { LayoutComponent } from './layout.component';
import { LayoutRoutingModule } from './layout-routing.module';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginModule } from '../login/login.module';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ReportBugViewComponent } from './report-bug-view/report-bug-view.component';
import { SuggestFeatureViewComponent } from './suggest-feature-view/suggest-feature-view.component';
import { LoaderModule } from '../shared/component/loader/loader.module';
import { TableModule } from 'primeng/table';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { TooltipModule } from 'primeng/tooltip';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { environment } from 'src/environments/environment';
import { MatSelectModule } from '@angular/material/select';

import { AgChartsAngularModule } from 'ag-charts-angular';  
import { DragDropModule } from '@angular/cdk/drag-drop';
import { NgspDetailsComponent } from './ngsp-details/ngsp-details.component';
import { MatExpansionModule } from '@angular/material/expansion';
import {MatButtonModule} from '@angular/material/button';
import { TimelineModule } from 'primeng/timeline';

export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};

@NgModule({
  declarations: [
    LayoutComponent,
    ReportBugViewComponent,
    SuggestFeatureViewComponent,
    NgspDetailsComponent
  ],
  imports: [
    AgChartsAngularModule,
    DragDropModule,
    CommonModule,
    NgbModule,
    FormsModule,
    ReactiveFormsModule,
    LayoutRoutingModule,
    MatSelectModule,
    LoginModule,
    HeaderModule,
    FooterModule,
    SideNavModule,
    DialogModule,
    ConfirmDialogModule,
    TableModule,
    LoaderModule,
    TooltipModule,
    MatExpansionModule,
    MatButtonModule,
    TimelineModule,
    NgxDaterangepickerMd.forRoot(),
    TranslateModule.forRoot({ defaultLanguage: 'en',
      loader: {
        provide: TranslateLoader,
        useFactory: (createTranslateLoader),
        deps: [HttpClient]
      }
    })
  ],
  exports: [LayoutComponent]
})
export class LayoutModule { }