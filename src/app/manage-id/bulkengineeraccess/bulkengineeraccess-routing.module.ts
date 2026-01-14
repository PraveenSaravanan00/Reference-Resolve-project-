import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BulkengineeraccessComponent } from './bulkengineeraccess.component';

const routes: Routes = [
  {
    path:'',
    component :BulkengineeraccessComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BulkengineeraccessRoutingModule { }
