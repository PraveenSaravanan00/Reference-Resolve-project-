import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { ToastrModule } from 'ngx-toastr';

import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { FileUploadModule } from 'primeng/fileupload';
import { GalleriaModule } from 'primeng/galleria';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TabViewModule } from 'primeng/tabview';
import { TimelineModule } from 'primeng/timeline';

import { IsgInboxComponent } from './isg-inbox.component';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { environment } from 'src/environments/environment';
import { ISGInboxRoutingModule } from './isg-inbox-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IsgAttachmentViewComponent } from './isg-attachment-view/isg-attachment-view.component';
import { LoaderModule } from '../shared/component/loader/loader.module';
import { MatExpansionModule } from '@angular/material/expansion';
import { TooltipModule } from 'primeng/tooltip';
export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};



@NgModule({
  declarations: [
    IsgInboxComponent,
    IsgAttachmentViewComponent
  ],
  imports: [
    CommonModule,
    ISGInboxRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    NgxDaterangepickerMd.forRoot(),
    ToastrModule.forRoot(),
    ButtonModule,
    DialogModule,
    FileUploadModule,
    GalleriaModule,
    InputTextModule,
    TableModule,
    TimelineModule,
    TabViewModule,
    LoaderModule,
    TooltipModule,
    MatExpansionModule,
    TranslateModule.forRoot({
      defaultLanguage: 'en',
      loader: {
        provide: TranslateLoader,
        useFactory: (createTranslateLoader),
        deps: [HttpClient]
      }
    })
  ]
})
export class IsgInboxModule { }
