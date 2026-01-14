import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ManageIdRoutingModule } from './manage-id-routing.module';
import { ManageIdComponent } from './manage-id.component';
import { EngineerAccessModule } from './engineer-access/engineer-access.module';
import { SubVendorsModule } from './sub-vendors/sub-vendors.module';
import { BulkengineeraccessComponent } from './bulkengineeraccess/bulkengineeraccess.component';
import { BulkengineeraccessModule } from './bulkengineeraccess/bulkengineeraccess.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActiveFseListModule } from './active-fse-list/active-fse-list.module';
import { AttendanceModule } from './attendance/attendance.module';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { environment } from 'src/environments/environment';

export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};

@NgModule({
  declarations: [
    ManageIdComponent,
  ],
  imports: [
    CommonModule,
    ManageIdRoutingModule,
    EngineerAccessModule,
    SubVendorsModule,
    BulkengineeraccessModule,
    ActiveFseListModule,
    AttendanceModule,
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
export class ManageIdModule { }