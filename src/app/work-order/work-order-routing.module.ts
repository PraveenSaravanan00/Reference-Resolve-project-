import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WorkOrderComponent } from './work-order.component';
import { NewOrderComponent } from './new-order/new-order.component';
import { AssignedOrderComponent } from './assigned-order/assigned-order.component';
import { RejectedOrderComponent } from './rejected-order/rejected-order.component';
import { WorkOrderDetailsComponent } from './work-order-details/work-order-details.component';
import { ClosedOrderComponent } from './closed-order/closed-order.component';

const routes: Routes = [
  {
    path: '', component: WorkOrderComponent,
    children: [
	  { path: '', redirectTo: 'new', pathMatch: 'full' },
	  { path: 'new', component: NewOrderComponent },
      { path: 'assigned', component: AssignedOrderComponent },
      // { path: 'rejected', component: RejectedOrderComponent },
      { path: 'closed', component: ClosedOrderComponent },
    ],
  },
  {
    path: 'details', component: WorkOrderDetailsComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WorkOrderRoutingModule { }
