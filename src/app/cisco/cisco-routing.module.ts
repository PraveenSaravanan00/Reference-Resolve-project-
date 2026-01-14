import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CiscoComponent } from './cisco.component';

const routes: Routes = [
  {
    path:'',
    component:CiscoComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CiscoRoutingModule { }
