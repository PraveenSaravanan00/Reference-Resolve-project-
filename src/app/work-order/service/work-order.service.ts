import { Injectable } from '@angular/core';
import { catchError, Observable, of, throwError } from 'rxjs';
import { ApiService } from 'src/app/core';
import { FSE_API_URL, PORTAL_SERVICE, CATEGORIES, SERVICE_API_URL, REPORT_API_URL } from 'src/app/core/constants/apiUrl.constants';

@Injectable({
  providedIn: 'root'
})
export class WorkOrderService {

  notificationCount = 0;
  fseList: any = null;
  fseFilters: any = null;
  reasonList: any[] = [];
  constructor(private apiService: ApiService) { }

  /**
   * Handle the error
   * @param {any} error
   */
  errorHandler(error: any): void {
    throwError(() => error);
  }

  /**
 * Fetch Work Order Count
 */
  getWorkOrderCount(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.WO_COUNT}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  getWoCount(body:any):Observable<any[]>{
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.GET_WO_COUNT}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  getAposValidation(body:any):Observable<any[]>{
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.GET_APOS_VALIDATION}`, body)
  }

  /**
 * Fetch Work Order Filter
 */
  getWorkOrderFilter(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.WO_FILTER}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  /**
 * Fetch Work Order Profiles
 */
  getWorkOrderFSE(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.WO_PROFILE}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }
  /**
 * Fetch Work Order List
 */
  getWorkOrder(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.WO_DETAILS}`, body);
  }

  updateWOColumns(body: any) {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.UPDATE_WO_TABLE_COLUMNS}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

    /**
 * Fetch Work Order List
 */
    getWorkOrderNotifications(body: any): Observable<any[]> {
      return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.WO_NOTIFICATIONS}`, body).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
    }

  getContinueWorkOrder(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.WO_FSEASSIGNMENT}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }
  /**
* Fetch Work Order Item History
*/
  getWorkOrderHistory(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.WO_History}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  /**
 * Get Fse Job Details
 */
  getFseJobDetails(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.JOB_DETAILS}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  /**
 * Get Fse Job Details
 */
  rescheduleByASP(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.WO_RESCHEDULE_BY_ASP}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  /**
* Get Reason List
*/
  getReasonList(param: string): Observable<any[]> {
    return this.apiService.getRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${CATEGORIES.CATEGORIES_REASON}?dropdownName=${param}`).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  getServiceHistoryList(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${SERVICE_API_URL.SERVICE_HISTORY}`, body).pipe(
      catchError(err => {
        this.errorHandler(err.error);
        return of([])
      })
    )
  }

  getworkOrder(param: any):Observable<any[]>{
    return this.apiService.getRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${SERVICE_API_URL.SERVICE_HISTORY_WO}?woNumber=${param}`).pipe(
      catchError(err=>{
        this.errorHandler(err.error);
        return of([])
      })
    )
  }

  getPartDetails(params: any): Observable<any[]> {
    return this.apiService.getRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.WO_PARTS}?requestType=${params.requestType}&userName=${params.userName}&workOrder=${params.workOrder}`).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  getStatusList(params: any): Observable<any[]>{
    return this.apiService.getRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.STATUS_LIST}?region=${params.region}`).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  getImg(url: string): Observable<any> {
    return this.apiService.getRequestImg(`${url}`, { Accept: "plain/text" }, {}, { responseType: "text" })
      .pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }

  getServiceReport(params: any): Observable<any[]> {
    return this.apiService.getRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.DOWNLOAD_SERVICE_REPORT}?workOrder=${params.soNumber}&fseId=${params.fseId}&timeZone=${sessionStorage.getItem('timezone')}`).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  getAttendance(username: any, month:string, year: string): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.GET_FSE_ATTENDANCE}?fseUserName=${username}&month=${month}&year=${year}&timeZone=${sessionStorage.getItem('timezone')}`, {}).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  submitAttendance(data: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.MARK_ATTENDANCE}`, data).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

 likeDislikeESDorMSN(data: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.LIKE_DISLIKE_MSN_ESD}`, data).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }
  UploadBulkAttendance(data: any) {
    return this.apiService.uploadPostRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.BULK_ATTENDANCE}`, data);
  }

  getTimeSlots(): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.TIME_SLOTS}`, {}).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  getAPOSList(data: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${REPORT_API_URL.APOS_REPORT}`, data).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  getNGSPDetailsList(data: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${REPORT_API_URL.NGSP_DETAILS}`, data).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

   uploadWoAttachment(data: any) {
      return this.apiService.uploadPostRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.UPLOAD_ATTACHMENT}`, data);
    }
}
