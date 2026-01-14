import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, catchError, Observable, of, throwError } from 'rxjs';
import { map } from 'rxjs/operators';
import { EncryptDecryptService, ApiService } from 'src/app/core';
import { PORTAL_SERVICE, LOGIN_API_URL } from 'src/app/core/constants/apiUrl.constants';
import { environment } from 'src/environments/environment';
import { ActivatedRoute } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {
  public currentUserSubject: BehaviorSubject<any>;
  public currentUser: Observable<any>;
  public TokenVar!: string;
  public NGSPWorkOrderId:any;
  constructor(private apiService: ApiService, private http: HttpClient, private encryptDecryptService: EncryptDecryptService,private route: ActivatedRoute) {
    this.currentUserSubject = new BehaviorSubject<any>(JSON.parse(localStorage.getItem('currentUser')!));
    this.currentUser = this.currentUserSubject.asObservable();
    this.route.queryParams.subscribe((res:any) => {
			if(res.wo && res.wo.length){
				this.NGSPWorkOrderId = res
			}
		})
  }
  
  /**
   * Handle the error
   * @param {any} error
   */
  errorHandler(error: any): void {
    throwError(() => error);
  }
  
  public get currentUserValue(): any {
    return this.currentUserSubject.value;
  }

  login(username: string, password: string, recaptcha: string) {
	let u =this.encryptDecryptService.encryptCBC(username);
	let p =this.encryptDecryptService.encryptCBC(password);

    return this.http.post<any>(`${environment.apiUrl}${PORTAL_SERVICE.RESOLVE_SERVICE}${LOGIN_API_URL.LOGIN}`, { userName: u, password: p, requestType: 'Portal', gcaptchaResponse: recaptcha })
      .pipe(map(user => {
        // store user details and jwt token in local storage to keep user logged in between page refreshes
        if(user && user.output){
	        let tokenString = 'Resolve ' + user.output.jwttoken
	        sessionStorage.setItem('currentUser', JSON.stringify(user.output));
	        sessionStorage.setItem('token', tokenString);
	        sessionStorage.setItem('loginNavDetails', user.output.userAccessList);
	        if (user.output.reportAccessList) {
	          sessionStorage.setItem('reportDetails', JSON.stringify(user.output.reportAccessList));
            user.output.userAccessList.push({
              accessCode: "REPORT",
              accessName: "Report",
              accessType: "Portal",
              icon: "pi pi-credit-card",
              routeName: "report"
            });
	        } else sessionStorage.setItem('reportDetails', JSON.stringify([]));
          sessionStorage.setItem('userAccessList', JSON.stringify(user.output.userAccessList));
          if (user?.output?.regionList) {
	          sessionStorage.setItem('regionList', JSON.stringify(user.output.regionList));
	        } else sessionStorage.setItem('regionList', JSON.stringify([]));
          sessionStorage.setItem('manageAccessList', JSON.stringify(user?.output?.manageAccessList || []));
	        sessionStorage.setItem('userName', user.output.userName);
	        sessionStorage.setItem('fullName', user.output.fullName);
	        sessionStorage.setItem('supportType', user.output.supportType);
	        sessionStorage.setItem('role', user.output.role);
          sessionStorage.setItem('roleType', user.output.roleType);
	        sessionStorage.setItem('region', user.output.region);
	        sessionStorage.setItem('country', user.output.country);
	        sessionStorage.setItem('status', user.output.status);
	        sessionStorage.setItem('flowType', user.output.flowType);
	        sessionStorage.setItem('flowTypeGlobal', user.output.flowType);
	        sessionStorage.setItem('city', user.output.city);
	        sessionStorage.setItem('email', user.output.email);
	
	        if (user.output.role === 'Vendor' || user.output.flowType === 'IBM') {
	          sessionStorage.setItem('activeTab', 'allCases');
	        } else {
	          sessionStorage.setItem('activeTab', 'myCases');
	        }
	        var timezone_offset_min: any = new Date().getTimezoneOffset(),
	          offset_hrs: any = Math.floor(Math.abs(timezone_offset_min / 60)),
	          offset_min: any = Math.abs(timezone_offset_min % 60),
	          timezone_standard!: any;
	        if (offset_hrs < 10)
	          offset_hrs = '0' + offset_hrs;
	        if (offset_min < 10)
	          offset_min = '0' + offset_min;
	        if (timezone_offset_min < 0)
	          timezone_standard = '+' + offset_hrs + ':' + offset_min;
	        else if (timezone_offset_min > 0)
	          timezone_standard = '-' + offset_hrs + ':' + offset_min;
          if(timezone_standard) {
            sessionStorage.setItem('timezone', timezone_standard);
          } else {
            sessionStorage.setItem('timezone', '+00:00');
          }
	        this.currentUserSubject.next(user);
		}
        return user;
      }));
  }

  ngspLogin(username: string, password: string,){
    let u =this.encryptDecryptService.encryptCBC(username);
	  let p =this.encryptDecryptService.encryptCBC(password);
    return this.http.post<any>(`${environment.apiUrl}${PORTAL_SERVICE.RESOLVE_SERVICE}${LOGIN_API_URL.NGSP_LOGIN}`, { userName: u, password: p, requestType: 'Portal'})
  }

  logout() {
    //remove user from local storage to log user out
    localStorage.setItem('isLoggedIn', 'false');
    this.currentUserSubject.next(null);
    sessionStorage.clear();
  }

  forgetpwd(userName: any) {
    let forgetpwd = {
      "userName": userName, //"aradhim", 
      "role": "NA",
      "requestType": "Portal"
    }
    return this.http.post(`${environment.apiUrl}${PORTAL_SERVICE.RESOLVE_SERVICE}${LOGIN_API_URL.FORGOTPASSWORD}`, forgetpwd)
  }

  fetchWarMsg() {
    let data = {
      "region": "NA",
      "type": "Portal"
    }
    return this.http.post(`${environment.apiUrl}${PORTAL_SERVICE.RESOLVE_SERVICE}${LOGIN_API_URL.FETCH}`, data)
  }
  
  getLanguages() {
    return this.http.get(`${environment.apiUrl}${PORTAL_SERVICE.RESOLVE_SERVICE}${LOGIN_API_URL.GET_FLAGS}`)
  }

  trackUserLanguage(data: any) {
    return this.http.post(`${environment.apiUrl}${PORTAL_SERVICE.RESOLVE_SERVICE}${LOGIN_API_URL.TRACK_USER_LANGUAGE}`, data)
  }

  /**
  * Fetch Work Order Filter
  */
  fseAutoAssignment(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${LOGIN_API_URL.FSE_AUTO_ASSIGNMENT}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }
  isMobile(): boolean {
    return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  }
}
