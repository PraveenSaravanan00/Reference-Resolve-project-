import { ReportTabComponent } from './report-tab/report-tab.component';
import { ReportComponent } from './report.component';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BulkReportComponent } from './bulk-report/bulk-report.component';
import { PostPreUsageReportComponent } from './post-pre-usage-report/post-pre-usage-report.component';
import { ActiveUserReportComponent } from './active-user-report/active-user-report.component';
import { DoaReportComponent } from './doa-report/doa-report.component';
import { RtvReportComponent } from './rtv-report/rtv-report.component';
import { ReturnpartstatusComponent } from './returnpartstatus/returnpartstatus.component';
import { EmeaIbmActiveUserReportComponent } from './emea-ibm-active-user-report/emea-ibm-active-user-report.component';
import { RplReportComponent } from './rpl-report/rpl-report.component';
import { OowReportComponent } from './oow-report/oow-report.component';
import { OowBulkReportComponent } from './oow-bulk-report/oow-bulk-report.component';
import { ReportDetailsComponent } from './report-tab/report-details/report-details.component';
import { PosReportComponent } from './pos-report/pos-report.component';
import { SbomReportComponent } from './sbom-report/sbom-report.component';
import { CustomerSurveyReportComponent } from './customer-survey-report/customer-survey-report.component';
import { AposReportComponent } from './apos-report/apos-report.component';
import { GtapReportComponent } from './gtap-report/gtap-report.component';
import { ReportAuthGuard } from './report-auth.guard';


const routes: Routes = [
  {
    path: '',
    component: ReportComponent,
    children: [
      {
        path: '',
        redirectTo: '', pathMatch: 'full'
      },
      {
        path: 'report-tab',
        component: ReportTabComponent,
        data: {
          breadcrumb: 'Report',
        },
        canActivate:[ReportAuthGuard],
        children: [
          {
              path: 'details',
              component: ReportDetailsComponent,
          }
        ]
      },
      {
        path: 'bulk-report',
        component: BulkReportComponent,
        canActivate:[ReportAuthGuard],
        data: {
          breadcrumb: 'Bulk Report',
        },
      },
      {
        path: 'post-pre-usage-report',
        component: PostPreUsageReportComponent,
        canActivate:[ReportAuthGuard],
        data: {
          breadcrumb: 'Post Pre-Usage Report',
        },
      },
      {
        path: 'active-user-report',
        component: ActiveUserReportComponent,
        canActivate:[ReportAuthGuard],
        data: {
          breadcrumb: 'Active User Report',
        },
      },
      {
        path: 'doa-report',
        component: DoaReportComponent,
        canActivate:[ReportAuthGuard],
        data: {
          breadcrumb: 'DOA Validation Report',
        },

      },
      {
        path: 'rtv-report',
        component: RtvReportComponent,
        canActivate:[ReportAuthGuard],
        data: {
          breadcrumb: 'RTV Returns',
        },
      },
      {
        path: 'rtv-parts-return',
        component: ReturnpartstatusComponent,
        canActivate:[ReportAuthGuard],
        data: {
          breadcrumb: 'AWSP RTV Returns',
        },
      },
      {
        path: 'sbom-report',
        component: SbomReportComponent,
        canActivate:[ReportAuthGuard],
        data: {
          breadcrumb: 'SBOM Report',
        },
      },
      {
        path: 'emea-ibm-active-user-report',
        component: EmeaIbmActiveUserReportComponent,
        canActivate:[ReportAuthGuard],
        data: {
          breadcrumb: 'EMEA IBM Active User Report',
        },
      },
      {
        path: 'rpl-report',
        component: RplReportComponent,
        canActivate:[ReportAuthGuard],
        data: {
          breadcrumb: 'RPL Report',
        },
      },
      {
        path: 'oow-report',
        component: OowReportComponent,
        canActivate:[ReportAuthGuard],
        data: {
          breadcrumb: 'OOW Report',
        },
      },
      {
        path: 'oow-bulk-report',
        component: OowBulkReportComponent,
        canActivate:[ReportAuthGuard],
        data: {
          breadcrumb: 'OOW Bulk Report',
        },
      },
      {
        path: 'pos-report',
        component: PosReportComponent,
        canActivate:[ReportAuthGuard],
        data: {
          breadcrumb: 'POSA Report',
        },
      },
      {
        path: 'apos-report',
        component: AposReportComponent,
        canActivate:[ReportAuthGuard],
        data: {
          breadcrumb: 'APOS Report',
        },
      },
      {
        path: 'gtap-report',
        component: GtapReportComponent,
        canActivate:[ReportAuthGuard],
        data: {
          breadcrumb: 'GTAP Report',
        },
      },
      {
        path: 'isg-report',
        loadChildren: () => import('../isg-inbox/isg-inbox.module').then(m => m.IsgInboxModule),
        canLoad:[ReportAuthGuard],
      },
      /*,
      {
        path: 'customer-survey-report',
        component: CustomerSurveyReportComponent,
        data: {
          breadcrumb: 'Customer Satisfaction Survey',
        },
      }*/
    ]
  }
];

@NgModule({
  imports: [
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class ReportRoutingModule { }
