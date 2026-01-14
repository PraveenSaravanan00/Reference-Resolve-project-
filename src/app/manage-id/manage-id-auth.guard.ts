import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ManageIdAuthGuard implements CanActivate {
  private router!: Router;
  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    // return true;
      const accessMap: { [key: string]: string } = {
      'activeEngineer': 'REAEL',
      'subVendors': 'REASV',
      'engineerAccess': 'REEAP',
      'bulkEngineerAccess': 'REEAPB',
      'attendance': 'REFAL'
    };

    const path = route.url[0]?.path;
    const requiredAccess = accessMap[path];

    if (requiredAccess && this.getUserAccess(requiredAccess)) {
      return true;
    } else {
      return false;
    }
  }

  getUserAccess(userAccess: string): boolean {
    const manageAccessList = JSON.parse(sessionStorage.manageAccessList || '[]');
    return manageAccessList.some((res: any) => res.accessCode === userAccess);
  }
  
}
