import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, CanActivateChild, CanLoad, Route, Router, RouterStateSnapshot, UrlSegment, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReportAuthGuard implements CanActivate, CanActivateChild, CanLoad {
  private router!: Router;
  accessMap: { [key: string]: string } = {
    'bulk-report': 'REBLR',
    'post-pre-usage-report': 'REPPUR',
    'active-user-report': 'REAUR',
    'doa-report': 'REDVR',
    'rtv-report': 'RERTVR',
    'rtv-parts-return': 'RERTVER',
    'sbom-report': 'RERSBOM',
    'emea-ibm-active-user-report': 'EMEA IBM Active User Report',
    'rpl-report': 'RERRPT',
    'oow-report': 'RECCRPT',
    'oow-bulk-report': 'RECCBLR',
    'pos-report': 'REPOSR',
    'apos-report': 'REAPOSRPT',
    'gtap-report': 'REGTAPRPT',
    'isg-report':'REISGINX',
    'report-tab':'RERPT',
  };
  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    // return true;

    const path = route.url[0]?.path;
    const requiredAccess = this.accessMap[path];

    if (requiredAccess && this.getUserAccess(requiredAccess)) {
      return true;
    } else {
      return false;
    }
  }
  canActivateChild(
    childRoute: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    return true;
  }
  canLoad(
    route: Route,
    segments: UrlSegment[]): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    // return true;
    
    const path = segments[0]?.path;
    const requiredAccess = this.accessMap[path];

    if (requiredAccess && this.getUserAccess(requiredAccess)) {
      return true;
    } else {
      this.router.navigate(['']);
      return false;
    }
  }


  getUserAccess(userAccess: string): boolean {
    const reportDetails = JSON.parse(sessionStorage.reportDetails || '[]');
    return reportDetails.some((res: any) => res.accessCode === userAccess);
  }
}
