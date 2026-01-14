import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ForgetPasswordComponent } from './forget-password.component';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { LoaderModule } from 'src/app/shared/component/loader/loader.module';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { environment } from 'src/environments/environment';
import { DropdownModule } from 'primeng/dropdown';

export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};

@NgModule({
  declarations: [
    ForgetPasswordComponent
  ],
  imports: [
    CommonModule,
    NgbModule,
    FormsModule,
    ReactiveFormsModule,
    DropdownModule,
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
export class ForgetPasswordModule { }