import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FseDashboardComponent } from './fse-dashboard.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

const routes: Routes = [
  {
    path: '',
    component: FseDashboardComponent,
  }
];

@NgModule({
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class FseDashboardRoutingModule { }
