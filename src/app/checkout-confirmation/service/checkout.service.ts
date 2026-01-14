import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject, lastValueFrom, throwError, catchError, of } from 'rxjs';

import { ApiService } from 'src/app/core';
import { CHECKOUT_API_URL, PORTAL_SERVICE } from 'src/app/core/constants/apiUrl.constants';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CheckoutService {
  endPoint = environment.apiUrl;
  private subject = new Subject<any>();

  constructor(
    private _http: HttpClient,
    private apiService: ApiService
    ) { }

      //  Error Handling
  errorHandler(error: any): void {
    throwError(() => error);
  }

  getFsePhoto(value: any): Observable<any[]> {
    return this.apiService.getRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${CHECKOUT_API_URL.FSE_DETAILS}?fseId=${value}`).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }

  getFeedbackReasons(): Observable<any[]> {
    return this.apiService.getRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${CHECKOUT_API_URL.FEEDBACK_REASONS}`).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }

  getStatusOf(apiReq:any): Observable<any[]> {
    return this.apiService.getRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${CHECKOUT_API_URL.DUPLICATE_ACTION_CHECK}/${apiReq.fseId}/${apiReq.uuId}`).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }

  submitRating(body: any): Observable<any[]> {
    return this.apiService.postRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${CHECKOUT_API_URL.SAVE_CUSTOMER_FEEDBACK}`, body).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }
}
