import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { MultiSelectModule } from 'primeng/multiselect';
import { ContextMenuModule } from 'primeng/contextmenu';
import { DropdownModule } from 'primeng/dropdown';
import { TimelineModule } from 'primeng/timeline';
import { CardModule } from "primeng/card";
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import {DragDropModule} from '@angular/cdk/drag-drop';

import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { LoaderModule } from 'src/app/shared/component/loader/loader.module';
import { MatExpansionModule } from '@angular/material/expansion';
import { CdkAccordionModule } from '@angular/cdk/accordion';
import { MatLegacyButtonModule as MatButtonModule } from '@angular/material/legacy-button';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { environment } from 'src/environments/environment';
import { RplGtapComponent } from './rpl-gtap.component';
import { RplGtapRoutingModule } from './rpl-gtap-routing.module';
import { ForwardAckComponent } from './forward-ack/forward-ack.component';

export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};
import { MatSelectModule } from '@angular/material/select';
import { UploadAttachmentComponent } from './upload-attachment/upload-attachment.component';
import { HeaderModule } from '../layout/header/header.module';
import { PendingReturnComponent } from './pending-return/pending-return.component';
import { ReadyToReturnComponent } from './ready-to-return/ready-to-return.component';
import { GeneratedDcComponent } from './generated-dc/generated-dc.component';
import { GtapDetailsComponent } from './gtap-details/gtap-details.component';
import { GenerateDcComponent } from './generate-dc/generate-dc.component';

import { BarcodeScannerLivestreamModule } from "ngx-barcode-scanner";
import { MatAutocompleteModule } from '@angular/material/autocomplete';

@NgModule({
  declarations: [
    RplGtapComponent,
    ForwardAckComponent,
    UploadAttachmentComponent,
    PendingReturnComponent,
    ReadyToReturnComponent,
    GeneratedDcComponent,
    GtapDetailsComponent,
    GenerateDcComponent,
    // SafePipe
  ],
  imports: [
    CommonModule,
    RplGtapRoutingModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    TableModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    TooltipModule,
    ContextMenuModule,
    DropdownModule,
    TimelineModule,
    CardModule,
    ConfirmDialogModule,
    MatSelectModule,
    NgxDaterangepickerMd.forRoot(),
    LoaderModule,
    MatExpansionModule,
    CdkAccordionModule,
    MatButtonModule,
    DragDropModule,
    HeaderModule,
    BarcodeScannerLivestreamModule,
    MatAutocompleteModule,
    TranslateModule.forRoot({ defaultLanguage: 'en',
      loader: {
        provide: TranslateLoader,
        useFactory: (createTranslateLoader),
        deps: [HttpClient]
      }
    })
  ],
  exports: [GtapDetailsComponent],
  providers: []
})
export class RplGtapModule { }
