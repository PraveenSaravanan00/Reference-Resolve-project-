import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OowReportComponent } from './oow-report.component';

const routes: Routes = [
  {
    path: '',
    component: OowReportComponent,
  }
];

@NgModule({
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class OowReportRoutingModule { }
