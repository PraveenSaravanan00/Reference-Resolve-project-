import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { WorkOrderRoutingModule } from './work-order-routing.module';
import { WorkOrderComponent } from './work-order.component';
import { NewOrderComponent } from './new-order/new-order.component';
import { AssignedOrderComponent } from './assigned-order/assigned-order.component';
import { RejectedOrderComponent } from './rejected-order/rejected-order.component';
import { DialogComponent } from './dialog/dialog.component';
import { FseDialogComponent } from './fse-dialog/fse-dialog.component';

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
import { RescheduleDialogComponent } from './reschedule-dialog/reschedule-dialog.component';
import { WorkOrderDetailsComponent } from './work-order-details/work-order-details.component';
import { TimeInputComponent } from './reschedule-dialog/time-input/time-input.component';
import { ClosedOrderComponent } from './closed-order/closed-order.component';
import { EditColumnsComponent } from './edit-columns/edit-columns.component';
import { SafePipe } from './work-order-details/safe.pipe';
import { MultiFseAssignComponent } from './multi-fse-assign/multi-fse-assign.component';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { environment } from 'src/environments/environment';

export const createTranslateLoader = (http: HttpClient) => {
  return new TranslateHttpLoader(http, `${environment.apiUrl}/ResolveAp/awsS3/downloadFile/translation-files/`, '.json');
};
import { MatSelectModule } from '@angular/material/select';
import { UploadAttachmentComponent } from './upload-attachment/upload-attachment.component';
import { HeaderModule } from '../layout/header/header.module';

@NgModule({
  declarations: [
    WorkOrderComponent,
    NewOrderComponent,
    AssignedOrderComponent,
    RejectedOrderComponent,
    DialogComponent,
    FseDialogComponent,
    RescheduleDialogComponent,
    WorkOrderDetailsComponent,
    TimeInputComponent,
    ClosedOrderComponent,
    EditColumnsComponent,
    SafePipe,
    MultiFseAssignComponent,
    UploadAttachmentComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    WorkOrderRoutingModule,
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
    TranslateModule.forRoot({ defaultLanguage: 'en',
      loader: {
        provide: TranslateLoader,
        useFactory: (createTranslateLoader),
        deps: [HttpClient]
      }
    })
  ],
  providers: []
})
export class WorkOrderModule { }
