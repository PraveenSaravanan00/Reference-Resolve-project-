import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, CanLoad, Route, Router, RouterStateSnapshot, UrlSegment, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LayoutAuthGuard implements CanLoad {
  accessMap: { [key: string]: string } = {
    'rpl-gtap': 'REGTAP',
    'gtap-dashboard': 'REGTAPDAB',
    "apos-validation":'REPAPOS',
    'inbox': 'REINX',
    'dashboard':'REDAB',
    'fse-dashboard': 'REDAB',
    'report': 'REPORT',
    'oow-report': 'RECCRPT',
    'oow-bulk-report':'RECCBLR',
    'manageid': 'REMID',
    'rpl': 'RERINX',
    'ciscoinbox':'RECCINX',
    'work-order': 'REFSE',
    'consumption-import':'REISGRPT',
    'isg-inbox':'REISGINX',
    'report-issue':'RERBP',
    'suggest-feature':'RESFVP',
    'report-issue-view':'RERBVP',
    'suggest-feature-view':'RESFVP',
    'vendor-management':'REVDMU',
    'user-management':'REUSM',
    'msn-approval' : 'RECINX'
 };

 private router!: Router;
 canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    return true;
 }

  canLoad(
  route: Route,
  segments: UrlSegment[]): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    

  const path = segments[0]?.path;
  const requiredAccess = this.accessMap[path];

  if (requiredAccess && this.getUserAccess(requiredAccess)) {
    return true;
  } else {
    return false;
  }
}

getUserAccess(userAccess: string): boolean {
  const userAccessList = JSON.parse(sessionStorage.userAccessList || '[]');
  return userAccessList.some((res: any) => res.accessCode === userAccess);
}

}
