import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { of } from 'rxjs/internal/observable/of';
import { throwError } from 'rxjs/internal/observable/throwError';
import { catchError } from 'rxjs/internal/operators/catchError';
import { ApiService } from 'src/app/core/api.service';
import { CISCO_API_URL, PORTAL_SERVICE } from 'src/app/core/constants/apiUrl.constants';

@Injectable({
  providedIn: 'root'
})
export class CiscoInboxService {

  constructor(private apiService: ApiService) { }

  /**
   * Handle the error
   * @param {any} error
   */
  errorHandler(error: any): void {
    throwError(() => error);
  }

  /**
 * Fetch Cisco Inbox Table
 * @param {number} 
 */
  getCiscoInboxTable(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${CISCO_API_URL.CISCO_INBOX}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  /**
* Cisco Case Search
* @param {number} 
*/
  getCiscoCaseSearch(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${CISCO_API_URL.CISCO_CASE_SEARCH}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  /**
* Cisco Part Search
* @param {number} 
*/
  checkCiscoParts(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${CISCO_API_URL.CHECK_CISCO_PARTS}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  /**
* Save Parts For Cisco
* @param {number} 
*/
  saveCiscoTicket(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${CISCO_API_URL.SAVE_CISCO_TICKETS}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  ciscoDetailPage(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${CISCO_API_URL.CISCO_DETAIL_PAGE}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  agentTicketAction(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${CISCO_API_URL.AGENT_TICKET_ACTION}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  fileUpload(formData: any): Observable<any[]> {
    return this.apiService.uploadPostRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${CISCO_API_URL.FILE_UPLOAD}`, formData).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  fileDelete(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${CISCO_API_URL.FILE_DELETE}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

}
