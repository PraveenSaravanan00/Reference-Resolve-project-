import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RplComponent } from './rpl.component';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { environment } from 'src/environments/environment';
export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};

const routes: Routes = [
  {
    path: '',
    component: RplComponent,
  }
];

@NgModule({
    imports: [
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
export class RplRoutingModule { }
