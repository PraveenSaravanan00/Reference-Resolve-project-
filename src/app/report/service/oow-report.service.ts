import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { retry, catchError } from 'rxjs/operators';

// Services
import { ApiService } from 'src/app/core/api.service';
import { PORTAL_SERVICE, REPORT_API_URL } from 'src/app/core/constants/apiUrl.constants';

@Injectable({
  providedIn: 'root'
})
export class OowReportService {

  constructor(private apiService: ApiService) { }
  
  /** Get the OOW Bulk report */
  getOOWReport(data: any): Observable<any> {
	return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${REPORT_API_URL.OOW_REPORT}`, data).pipe(catchError(this.errorHandler));
  }
	
  /** download the OOW Bulk report */
//  downloadOOWReport(params:object): Observable<any> {
//	return this.apiService.getRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${REPORT_API_URL.OOW_REPORT_DOWNLOAD}`,{} ,{...params}).pipe(catchError(this.errorHandler));
//  }
   
  /** Get the OOW Bulk report */
  getOOWBulkReport(): Observable<any> {
	return this.apiService.getRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${REPORT_API_URL.OOW_BULK_REPORT}`).pipe(catchError(this.errorHandler));
  }
	
  /** download the OOW Bulk report */
  downloadOOWBulkReport(params:object): Observable<any> {
	return this.apiService.getRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${REPORT_API_URL.OOW_BULK_REPORT_DOWNLOAD}`,{} ,{...params}).pipe(catchError(this.errorHandler));
  }
  
  /**
   * @param deleteFile
  */

  deleteOOWBulkFile(params:object):Observable<any> {
  	return this.apiService.getRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${REPORT_API_URL.OOW_BULK_REPORT_DELETE}`,{} ,{...params}).pipe(catchError(this.errorHandler));
  }
  
  /**
   * generateReport
  */

  generateOOWBulkReport(data:any):Observable<any> {
  	return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${REPORT_API_URL.OOW_BULK_REPORT_GENERATEEXCEL}`, data).pipe(catchError(this.errorHandler));
  }
  
  /** Handle the error */
  errorHandler(error: any) {
    return throwError(() => error);
  }
}
