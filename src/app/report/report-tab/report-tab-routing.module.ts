import { ReportTabComponent } from './report-tab.component';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { TabViewModule } from 'primeng/tabview';
import {GalleriaModule} from 'primeng/galleria';

const routes: Routes = [
  {
    path: '',
    component: ReportTabComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule,
    TabViewModule,
    GalleriaModule]
})
export class ReportTabRoutingModule { }
