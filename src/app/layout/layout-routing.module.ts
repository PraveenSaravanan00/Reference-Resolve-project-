import { LayoutComponent } from './layout.component';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReportBugComponent } from './report-bug/report-bug.component';
import { SuggestFeatureComponent } from './suggest-feature/suggest-feature.component';
import { ReportBugViewComponent } from './report-bug-view/report-bug-view.component';
import { SuggestFeatureViewComponent } from './suggest-feature-view/suggest-feature-view.component';
import { LayoutAuthGuard } from '../core/layout-auth.guard';
import { NgspDetailsComponent } from './ngsp-details/ngsp-details.component';

const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path:'rpl-gtap',
        loadChildren : () => import('../rpl-gtap/rpl-gtap.module').then(m => m.RplGtapModule),
        canLoad:[LayoutAuthGuard],
        data: {
          breadcrumb: 'GTAP Strac',
        }
      },
      {
        path:'gtap-dashboard',
        loadChildren : () => import('../gtap-dashboard/gtap-dashboard.module').then(m => m.GtapDashboardModule),
        canLoad:[LayoutAuthGuard],
        data: {
          breadcrumb: 'GTAP Strac Dashboard',
        }
      },
      {
        path : 'apos-validation',
       loadChildren : () => import('../apos-validation/apos-validation.module').then(m => m.AposValidationModule),
       canLoad:[LayoutAuthGuard],
        data: {
          breadcrumb: 'Upsell',
        },
      },
      {
        path: '',
        redirectTo: 'inbox',
        pathMatch: 'full'
      },
      {
        path: 'inbox',
        loadChildren: () => import('../inbox/inbox.module').then(m => m.InboxModule),
        canLoad:[LayoutAuthGuard],
        data: {
          breadcrumb: 'Inbox',
        },
       
      },
      {
        path: 'dashboard',
        loadChildren: () => import('../dashboard/dashboard.module').then(m => m.DashboardModule),
        canLoad:[LayoutAuthGuard],
        data: {
          breadcrumb: 'Dashboard',
        },
       
      },
      {
        path : 'fse-dashboard',
        loadChildren: () => import('../fse-dashboard/fse-dashboard.module').then(m => m.FseDashboardModule),
        canLoad:[LayoutAuthGuard],
        data: {
          breadcrumb: 'Dashboard',
        },
       
      },
      {
        path: 'report',
        loadChildren: () => import('../report/report.module').then(m => m.ReportModule),
        canLoad:[LayoutAuthGuard],
        data: {
          breadcrumb: 'Report',
        },
       
      },
	  {
	    path: 'oow-report',
	    loadChildren: () => import('../report/oow-report/oow-report.module').then(m => m.OowReportModule),
      canLoad:[LayoutAuthGuard],
	    data: {
	      breadcrumb: 'OOW Report',
	    },
	  },
	  {
	    path: 'oow-bulk-report',
	    loadChildren: () => import('../report/oow-bulk-report/oow-bulk-report.module').then(m => m.OowBulkReportModule),
      canLoad:[LayoutAuthGuard],
	    data: {
	      breadcrumb: 'OOW Bulk Report',
	    },
	  },
      {
        path: 'manageid',
        loadChildren: () => import('../manage-id/manage-id.module').then(m => m.ManageIdModule),
        canLoad:[LayoutAuthGuard],
        data: {
          breadcrumb: 'Manage ID',
        },
      
      },
      {
        path: 'rpl',
        loadChildren: () => import('../rpl/rpl.module').then(m => m.RplModule),
        canLoad:[LayoutAuthGuard],
        data: {
          breadcrumb: 'RPL Inbox',
        },
       
      },
      {
        path: 'ciscoinbox',
        loadChildren: () => import('../cisco/cisco.module').then(m => m.CiscoModule),
        canLoad:[LayoutAuthGuard],
        data: {
          breadcrumb: 'Cisco Inbox',
        },
       
      },
      { 
		    path: 'work-order', loadChildren: () => import('../work-order/work-order.module').then(m => m.WorkOrderModule),
        canLoad:[LayoutAuthGuard],
      	data: {breadcrumb: 'Work Order'}
      },
      { 
		    path: 'report-issue', component: ReportBugComponent,
        canActivate:[LayoutAuthGuard],
      	data: {breadcrumb: 'Report Issue'}
      },
      { 
		    path: 'suggest-feature', component: SuggestFeatureComponent,
        canActivate:[LayoutAuthGuard],
      	data: {breadcrumb: 'Suggest a Feature'}
      },
      { 
		    path: 'report-issue-view', component: ReportBugViewComponent,
        canActivate:[LayoutAuthGuard],
      	data: {breadcrumb: 'Report Issue View'}
      },
      { 
		    path: 'suggest-feature-view', component: SuggestFeatureViewComponent,
        canActivate:[LayoutAuthGuard],
      	data: {breadcrumb: 'Suggest Feature View'}
      },
      {
       path: 'ngsp-details',
       component: NgspDetailsComponent,
       data: {breadcrumb: 'NGSP Work Details'}
      },
      {
        path: 'consumption-import',
        loadChildren: () => import('../consumption-import/consumption-import.module').then(m => m.ConsumptionImportModule),
        canLoad:[LayoutAuthGuard],
       
        data: {
          breadcrumb: 'Consumption Import',
        },
       
      },
      {
        path: 'isg-inbox',
        loadChildren: () => import('../isg-inbox/isg-inbox.module').then(m => m.IsgInboxModule),
        canLoad:[LayoutAuthGuard],
        data: {
          breadcrumb: 'ISG Inbox',
        },
      },
      {
        path : 'msn-approval',
      loadChildren : () => import('../msn-approval/msn-approval.module').then(m => m.MsnApprovalModule),
       canLoad:[LayoutAuthGuard],
        data: {
          breadcrumb: 'MSN Approval',
        },
      },
      { 
		    path: 'vendor-management', loadChildren: () => import('../admin/vendor/vendor.module').then(m => m.VendorModule),
        canLoad:[LayoutAuthGuard],
      	data: {breadcrumb: 'Vendor List'}
      },
      { 
		    path: 'user-management', loadChildren: () => import('../admin/user/user-management.module').then(m => m.UserManagementModule),
        canLoad:[LayoutAuthGuard],
      	data: {breadcrumb: ''}
      },
    ]
  }
];

@NgModule({
    imports: [
      RouterModule.forChild(routes)
    ],
    exports: [RouterModule]
})
export class LayoutRoutingModule { }
