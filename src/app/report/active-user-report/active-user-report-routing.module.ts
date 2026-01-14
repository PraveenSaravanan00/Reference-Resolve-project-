import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ActiveUserReportComponent } from './active-user-report.component';

const routes: Routes = [
  {
    path: '',
    component: ActiveUserReportComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ActiveUserReportRoutingModule { }
