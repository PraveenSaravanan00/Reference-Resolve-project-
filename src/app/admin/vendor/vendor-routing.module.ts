import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VendorListComponent } from './vendor-list/vendor-list.component';
import { AddUpdateVendorComponent } from './add-update-vendor/add-update-vendor.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'vendor-list',
    pathMatch: 'full',
  },
  {
    path: 'vendor-list',
    component: VendorListComponent,
    pathMatch: 'full',
  },
  {
    path: 'add',
    component: AddUpdateVendorComponent,
    pathMatch: 'full',
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VendorRoutingModule { }