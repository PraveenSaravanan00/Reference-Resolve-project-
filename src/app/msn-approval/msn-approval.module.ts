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
import { DragDropModule } from '@angular/cdk/drag-drop';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { LoaderModule } from 'src/app/shared/component/loader/loader.module';
import { MatExpansionModule } from '@angular/material/expansion';
import { CdkAccordionModule } from '@angular/cdk/accordion';
import { MatLegacyButtonModule as MatButtonModule } from '@angular/material/legacy-button';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { environment } from 'src/environments/environment';

export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};

import { MatSelectModule } from '@angular/material/select';
import { HeaderModule } from '../layout/header/header.module';
import { BarcodeScannerLivestreamModule } from "ngx-barcode-scanner";
import { MsnApprovalRoutingModule } from './msn-approval-routing.module';
import { MsnApprovalListComponent } from './msn-approval-list/msn-approval-list.component';

@NgModule({
  declarations: [MsnApprovalListComponent],
  imports: [
    CommonModule,
    MsnApprovalRoutingModule,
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
export class MsnApprovalModule { }
