import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BulkengineeraccessComponent } from './bulkengineeraccess/bulkengineeraccess.component';
import { EngineerAccessComponent } from './engineer-access/engineer-access.component';
import { ManageIdComponent } from './manage-id.component';
import { SubVendorsComponent } from './sub-vendors/sub-vendors.component';
import { ActiveFseListComponent } from './active-fse-list/active-fse-list.component';
import { AttendanceComponent } from './attendance/attendance.component';
import { ManageIdAuthGuard } from './manage-id-auth.guard';

const routes: Routes = [
  {
    path: '',
    component: ManageIdComponent,
    children: [
      // {
      //   path: '',
      //   redirectTo: 'engineerAccess', pathMatch: 'full'
      // },
      {
        path: 'engineerAccess',
        component: EngineerAccessComponent,
        canActivate:[ManageIdAuthGuard]
      },
      {
        path: 'subVendors',
        component: SubVendorsComponent,
        canActivate:[ManageIdAuthGuard]
      },
      {
        path: 'bulkEngineerAccess',
        component: BulkengineeraccessComponent,
        canActivate:[ManageIdAuthGuard]
      },
      {
        path: 'activeEngineer',
        component: ActiveFseListComponent,
        canActivate:[ManageIdAuthGuard]
      },
      {
        path: 'attendance',
        component: AttendanceComponent,
        canActivate:[ManageIdAuthGuard]
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ManageIdRoutingModule { }
