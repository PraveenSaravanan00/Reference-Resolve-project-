import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SubVendorsComponent } from './sub-vendors.component';

const routes: Routes = [
  {
    path: '',
    component: SubVendorsComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SubVendorsRoutingModule { }
