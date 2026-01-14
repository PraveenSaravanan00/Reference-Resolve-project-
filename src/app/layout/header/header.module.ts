import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { HeaderRoutingModule } from './header-routing.module';
import { HeaderComponent } from './header.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportBugComponent } from '../report-bug/report-bug.component';
import { ConfirmationDialogComponent } from '../confirmation-dialog/confirmation-dialog.component';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SuggestFeatureComponent } from '../suggest-feature/suggest-feature.component';
import { LoaderModule } from 'src/app/shared/component/loader/loader.module';
import { TooltipModule } from 'primeng/tooltip';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { DropdownModule } from 'primeng/dropdown';
import { environment } from 'src/environments/environment';

export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};

@NgModule({
  declarations: [HeaderComponent,ReportBugComponent, SuggestFeatureComponent,
    ConfirmationDialogComponent,],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    HeaderRoutingModule,
    DialogModule,
    ConfirmDialogModule,
    LoaderModule,
    TooltipModule,
    NgbModule,
    DropdownModule,
    TranslateModule.forRoot({ defaultLanguage: 'en',
      loader: {
        provide: TranslateLoader,
        useFactory: (createTranslateLoader),
        deps: [HttpClient]
      }
    })
  ],
  exports : [HeaderComponent,ConfirmationDialogComponent]
})
export class HeaderModule { }
