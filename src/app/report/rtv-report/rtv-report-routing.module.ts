import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RtvReportComponent } from './rtv-report.component';

const routes: Routes = [
  {
    path: '',
    component: RtvReportComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RtvReportRoutingModule { }
