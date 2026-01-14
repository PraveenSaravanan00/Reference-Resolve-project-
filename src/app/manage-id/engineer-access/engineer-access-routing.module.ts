import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EngineerAccessComponent } from './engineer-access.component';

const routes: Routes = [
  {
    path: '',
    component: EngineerAccessComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EngineerAccessRoutingModule { }
