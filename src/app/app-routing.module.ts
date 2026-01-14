import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ForgetPasswordComponent } from './forget-password/forget-password.component';
import { CheckoutConfirmationComponent } from './checkout-confirmation/checkout-confirmation.component';
import { CheckinConfirmationComponent } from './checkin-confirmation/checkin-confirmation.component';
import { UserModule } from './user/user.module';
import { RescheduleConfirmationComponent } from './reschedule-confirmation/reschedule-confirmation.component';
import { AuditReportsComponent } from './audit-reports/audit-reports.component';
import { AuthGuard } from './core/auth.guard';
import { CustomerSurveyComponent } from './customer-survey/customer-survey.component';
import { PageNotFoundComponent } from './page-not-found/page-not-found.component';
import { FseLocationComponent } from './fse-location/fse-location.component';
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy.component';

const routes1: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadChildren: () => UserModule
  },
  {
    path: 'forget-password',    
    component: ForgetPasswordComponent
   },
  {
    path: '404',    
    component: PageNotFoundComponent
   },
   {
    path: 'privacy-policy',    
    component: PrivacyPolicyComponent
   },
   {
    path: 'checkout-confirmation/:uuId/:fseId/:regionFlag',
    component: CheckoutConfirmationComponent
   },
   {
    path: 'checkin-confirmation/:uuId/:fseId',
    component: CheckinConfirmationComponent
   },
   {
    path: 'reschedule-confirmation/:uuId/:fseId',
    component: RescheduleConfirmationComponent
   },
   {
    path: 'audit-report/:region',
    component: AuditReportsComponent
   },
   {
    path: 'fse-live-location/:fseId',
    component: FseLocationComponent
   },
   /*
   {
    path: 'customer-survey/:uuid',
    component: CustomerSurveyComponent
   },
  */
  {
    path: 'home',
    loadChildren: () => import('./layout/layout.module').then(m => m.LayoutModule),
    canActivate: [AuthGuard]
  },
  {
    path: '**',
    redirectTo: 'login',
    pathMatch: 'full'
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes1,{ useHash: true })],
  exports: [RouterModule],
})
export class AppRoutingModule { }