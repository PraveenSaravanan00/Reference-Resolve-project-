import { Injectable } from '@angular/core';
import { Observable, throwError, catchError, of } from 'rxjs';
import { ApiService } from 'src/app/core';
import { CUSTOMER_SURVEY_API_URL, PORTAL_SERVICE } from 'src/app/core/constants/apiUrl.constants';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CustomerSurveyService {
  endPoint = environment.apiUrl;

  constructor(
    private apiService: ApiService
  ) { }

  errorHandler(error: any): void {
    throwError(() => error);
  }

  getSurveyData(apiReq: any): Observable<any[]> {
    return this.apiService.postRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${CUSTOMER_SURVEY_API_URL.GET_DETAILS}`, apiReq).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }

  submitSurvey(body: any): Observable<any[]> {
    return this.apiService.postRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${CUSTOMER_SURVEY_API_URL.SAVE_CUSTOMER_FEEDBACK}`, body).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }
}
