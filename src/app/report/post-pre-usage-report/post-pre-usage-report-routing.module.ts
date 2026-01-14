import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PostPreUsageReportComponent } from './post-pre-usage-report.component';

const routes: Routes = [
  {
    path: '',
    component: PostPreUsageReportComponent,
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PostPreUsageReportRoutingModule { }
