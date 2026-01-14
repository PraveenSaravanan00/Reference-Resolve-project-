import { Injectable } from '@angular/core';
import { catchError, from, Observable, of, switchMap, throwError } from 'rxjs';
import { ApiService } from 'src/app/core';
import { GTAP_URL, PORTAL_SERVICE, } from 'src/app/core/constants/apiUrl.constants';

@Injectable({
  providedIn: 'root'
})
export class GtapService {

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
  // getWorkOrderCount(body: any): Observable<any[]> {
  //   return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.WO_COUNT}`, body).pipe(
  //     catchError(err => {
  //       this.errorHandler(err);
  //       return of([]);
  //     })
  //   );
  // }

  // getWoCount(body:any):Observable<any[]>{
  //   return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${FSE_API_URL.GET_WO_COUNT}`, body).pipe(
  //     catchError(err => {
  //       this.errorHandler(err);
  //       return of([]);
  //     })
  //   );
  // }

  /**
 * Fetch Work Order List
 */
  getGtapWorkOrder(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${GTAP_URL.GTAP_WO_LIST}`, body);
  }

  getGtapReport(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${GTAP_URL.GTAP_REPORT}`, body);
  }

  getLogisticsList(): Observable<any[]> {
    return this.apiService.getRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${GTAP_URL.LOGISTICS_LIST}`);
  }

  generateDC(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${GTAP_URL.GENERATE_DC}`, body);
  }

  gtapWODetails(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${GTAP_URL.GTAP_WO_DETAILS}`, body);
  }

  updateRemark(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${GTAP_URL.REMARK_UPDATE}`, body);
  }

  getPrintPDF(dcNo: any): Observable<any[]> {
    return this.apiService.getRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${GTAP_URL.DOWNLOAD_DC}?dcNo=${dcNo}`);
  }

  getGtapDashboardCount(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${GTAP_URL.GTAP_DASHBOARD_COUNT}`, body);
  }

  getGeneratedDCs(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${GTAP_URL.DC_LIST}`, body);
  }

  getAcceptReject(body:any):Observable<any[]>{
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${GTAP_URL.ACCEPT_REJECT}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  getUploadCommon(body:any): Observable<any[]> {
    return this.apiService.uploadPostRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${GTAP_URL.UPLOAD_COMMON}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }

  getSoLineIdList(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${GTAP_URL.SO_LINE_ID_LIST}`, body);
  }

  getVendorById(id: any): Observable<any[]> {
    const url = `${PORTAL_SERVICE.RESOLVE_SERVICE}${GTAP_URL.GET_VENDOR_BY_ID}?subVendorId=${id}`;
    return from(this.apiService.getAPI(url)).pipe(switchMap(res => res));
  }

  createVendor(payload: any): Observable<any[]> {
    const url = `${PORTAL_SERVICE.RESOLVE_SERVICE}${GTAP_URL.CREATE_VENDOR}`;
    return from(this.apiService.postAPI(url, payload)).pipe(switchMap(res => res));
  }

  updateVendor(payload: any): Observable<any> {
    const url = `${PORTAL_SERVICE.RESOLVE_SERVICE}${GTAP_URL.UPDATE_VENDOR}`;
    return from(this.apiService.postAPI(url, payload)).pipe(switchMap(res => res));
  }

}
