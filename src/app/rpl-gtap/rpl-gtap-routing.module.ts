import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RplGtapComponent } from './rpl-gtap.component';
import { ForwardAckComponent } from './forward-ack/forward-ack.component';
import { PendingReturnComponent } from './pending-return/pending-return.component';
import { ReadyToReturnComponent } from './ready-to-return/ready-to-return.component';
import { GeneratedDcComponent } from './generated-dc/generated-dc.component';
import { GtapDetailsComponent } from './gtap-details/gtap-details.component';

const routes: Routes = [
  {
    path: '', component: RplGtapComponent,
    children: [
      { path: '', redirectTo: 'forward', pathMatch: 'full' },
      { path: 'forward', component: ForwardAckComponent },
      { path: 'pending', component: PendingReturnComponent },
      { path: 'ready', component: ReadyToReturnComponent },
      { path: 'generated', component: GeneratedDcComponent },
    ],
  },
  {
    path: 'details',component:GtapDetailsComponent
  }
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})

export class RplGtapRoutingModule { }