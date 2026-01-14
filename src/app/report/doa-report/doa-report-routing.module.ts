import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DoaReportComponent } from './doa-report.component';

const routes: Routes = [
  {
    path: '',
    component: DoaReportComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DoaReportRoutingModule { }
