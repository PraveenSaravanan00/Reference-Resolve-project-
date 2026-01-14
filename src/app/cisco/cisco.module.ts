import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { DialogModule } from 'primeng/dialog';
import { FileUploadModule } from 'primeng/fileupload';
import { ToastrModule } from 'ngx-toastr';
import { TabViewModule } from 'primeng/tabview';
import { MatLegacySliderModule as MatSliderModule } from '@angular/material/legacy-slider';
import { MatStepperModule } from '@angular/material/stepper';
import { CiscoRoutingModule } from './cisco-routing.module';
import { CiscoComponent } from './cisco.component';
import { SafePipe } from './services/safe.pipe';
import { LoaderModule } from 'src/app/shared/component/loader/loader.module';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { environment } from 'src/environments/environment';

export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};

@NgModule({
  declarations: [CiscoComponent,SafePipe],
  imports: [
    CommonModule,
    CiscoRoutingModule,
    CommonModule,
    InputTextModule,
    TableModule,
    ButtonModule,
    FormsModule,
    NgxDaterangepickerMd.forRoot(),
    DialogModule,
    ToastrModule.forRoot(),
    ReactiveFormsModule,
    TabViewModule,
    FileUploadModule,
    MatSliderModule,
    MatStepperModule,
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
export class CiscoModule { }
