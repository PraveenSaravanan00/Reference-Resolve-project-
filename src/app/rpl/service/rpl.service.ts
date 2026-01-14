import { Injectable } from '@angular/core';
import { catchError, Observable, of, throwError } from 'rxjs';
import { ApiService } from 'src/app/core';

import { RPL_API_URL, PORTAL_SERVICE } from 'src/app/core/constants/apiUrl.constants';


@Injectable({
  providedIn: 'root'
})
export class RplService {

  constructor(
    private apiService: ApiService

  ) { }

  //  Error Handling
  errorHandler(error: any): void {
    throwError(() => error);
  }

  // RPL Reports
  getRplReports(body: any): Observable<any[]> {
    return this.apiService.postRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${RPL_API_URL.RPL_REPORTS}`, body).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }

  // RPL Details
  getRplDetails(body: any): Observable<any[]> {
    return this.apiService.postRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${RPL_API_URL.RPL_DETAILS}`, body).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }

    // Form Submission
    submitForm(body: any): Observable<any[]> {
      return this.apiService.postRequest
        (`${PORTAL_SERVICE.RESOLVE_SERVICE}${RPL_API_URL.RPL_SUBMIT_FORM}`, body).pipe(
          catchError(err => {
            this.errorHandler(err);
            return of([]);
          })
        );
    }
  
  // RPL Categories
  getRplCategories(data: string): Observable<any[]> {
    return this.apiService.getRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${RPL_API_URL.RPL_CATEGORIES}?dropdownName=${data}`).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }

// Revert RDC Acknowledgement
  submitAdminComments(body: any): Observable<any[]> {
    return this.apiService.postRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${RPL_API_URL.RPL_SUBMIT_ADMIN_COMMENTS}`, body).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }
}
