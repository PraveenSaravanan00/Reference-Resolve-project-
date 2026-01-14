import { Injectable } from '@angular/core';
import { catchError, Observable, of, throwError } from 'rxjs';
import { ApiService } from 'src/app/core';
import { FSE_API_URL, PORTAL_SERVICE, CATEGORIES, SERVICE_API_URL, REPORT_API_URL } from 'src/app/core/constants/apiUrl.constants';


@Injectable({
  providedIn: 'root'
})
export class AposValidationService {

  constructor(private apiService: ApiService) { }

  /**
  * Handle the error
  * @param {any} error
  */

  errorHandler(error: any): void {
    throwError(() => error);
  }

   getAposValidation(body:any):Observable<any[]>{
      return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.GET_APOS_VALIDATION}`, body)
   }
}
