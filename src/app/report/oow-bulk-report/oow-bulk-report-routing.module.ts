import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OowBulkReportComponent } from './oow-bulk-report.component';

const routes: Routes = [
  {
    path: '',
    component: OowBulkReportComponent,
  }
];

@NgModule({
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class OowBulkReportRoutingModule { }
