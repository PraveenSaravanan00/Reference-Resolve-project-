import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AposValidationComponent } from './apos-validation.component';

const routes: Routes = [
  {
    path: '',
    component: AposValidationComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AposValidationRoutingModule { }
