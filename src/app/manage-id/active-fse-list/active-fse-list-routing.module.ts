import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ActiveFseListComponent } from './active-fse-list.component';

const routes: Routes = [
  {
    path: '',
    component: ActiveFseListComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ActiveFseListRoutingModule { }
