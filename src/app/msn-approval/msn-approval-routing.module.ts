import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MsnApprovalListComponent } from './msn-approval-list/msn-approval-list.component';

const routes: Routes = [{
  path: '',
  component: MsnApprovalListComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MsnApprovalRoutingModule { }
