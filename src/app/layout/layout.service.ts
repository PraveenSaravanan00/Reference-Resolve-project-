import { Router, NavigationEnd, ActivatedRouteSnapshot, Data } from '@angular/router';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { filter } from 'rxjs/operators';
import { ApiService } from '../core';
import { COMMON_URL, FSE_API_URL, PORTAL_SERVICE } from '../core/constants/apiUrl.constants';
export interface Breadcrumb {
  label: string;
  url: string;
};

@Injectable({
  providedIn: 'root'
})
export class LayoutService {
  public closeModalPopup = new Subject();
  public toggleSidebar = new Subject<boolean>();
  public getTabActive = new Subject();


  private readonly _breadcrumbs$ = new BehaviorSubject<Breadcrumb[]>([]);

  readonly breadcrumbs$ = this._breadcrumbs$.asObservable();

  constructor(private apiService: ApiService, private router: Router) {
    this.router.events.pipe(
      
      filter((event) => event instanceof NavigationEnd)
    ).subscribe(event => {
      const root = this.router.routerState.snapshot.root;
     
      const breadcrumbs: Breadcrumb[] = [];
      this.addBreadcrumb(root, [], breadcrumbs);
  
      
      let uniq:any = {}
      let arrFiltered = breadcrumbs.filter(obj => !uniq[obj.label] && (uniq[obj.label] = true));
      this._breadcrumbs$.next(arrFiltered);
    });
  }

  private addBreadcrumb(route: ActivatedRouteSnapshot, parentUrl: string[], breadcrumbs: Breadcrumb[]) {
    if (route) {
     
      const routeUrl = parentUrl.concat(route.url.map(url => url.path));

      // Add an element for the current route part
      if (route.data.breadcrumb) {
        const breadcrumb = {
          label: this.getLabel(route.data),
          url: '/' + routeUrl.join('/')
        };
        breadcrumbs.push(breadcrumb);
      }
      this.addBreadcrumb(route.firstChild!, routeUrl, breadcrumbs);
    }
  }

  private getLabel(data: Data) {
    // The breadcrumb can be defined as a static string or as a function to construct the breadcrumb element out of the route data
    return typeof data.breadcrumb === 'function' ? data.breadcrumb(data) : data.breadcrumb;
  }

  setToggleValue(data: boolean) {
    this.toggleSidebar.next(data);
  }
  setTabActive(){
    this.getTabActive.next('');
  }
  closeModal(){
    this.closeModalPopup.next('');
  }

  ReportIssue(data: any) {
    return this.apiService.uploadPostRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${COMMON_URL.REPORT_ISSUE}`, data);
  }

  SuggestFeature(data: any) {
    return this.apiService.uploadPostRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${COMMON_URL.SUGGEST_FEATURE}`, data);
  }

  getReportedIssues(data: any) {
    return this.apiService.uploadPostRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${COMMON_URL.GET_REPORTED_ISSUES}`, data);
  }

  getSuggestedFeatures(data: any) {
    return this.apiService.uploadPostRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${COMMON_URL.GET_SUGGESTED_FEATURES}`, data);
  }
}