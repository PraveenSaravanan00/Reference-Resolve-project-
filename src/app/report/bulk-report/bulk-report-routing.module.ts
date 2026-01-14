import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BulkReportComponent } from './bulk-report.component';

const routes: Routes = [
  {
    path: '',
    component: BulkReportComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BulkReportRoutingModule { }
