import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject, lastValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ApiService } from 'src/app/core/api.service';
import { PORTAL_SERVICE, REPORT_API_URL } from '../core/constants/apiUrl.constants';
import { catchError, of, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BulkReportService {
  endPoint = environment.apiUrl;
  private subject = new Subject<any>();

  constructor(private _http: HttpClient, private apiService: ApiService) { }

  /**
   * @param getBulkReport
   *  @returns api response
   * 
  */
  async getBulkReport(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.get(`${this.endPoint}/ResolveAp/fileList`,{params:{region:apiReq.region,reportType:apiReq.reportType}}))
    } 
    catch(err){
      return err;
    }
  }

  /**
   * @param deleteFile
  */

  async deleteFile(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.get(`${this.endPoint}/ResolveAp/deleteFile`,{params:{fileName:apiReq.fileName,region:apiReq.region,reportType:apiReq.reportType}}))
    } 
    catch(err){
      return err;
    }
  }
  /**
   * 
   * @param apiReq 
   * @returns
   */
  async downloadFile(apiReq:any):Promise<any> {
    try {
      return await(this._http.get(`${this.endPoint}/ResolveAp/downloadFile`, apiReq))
    } 
    catch(err){
      return err;
    }
  }

  async generateReport(apiReq:any):Promise<any> {
    try {
      return await lastValueFrom(this._http.post(`${this.endPoint}/ResolveAp/generateExcel`,apiReq))
    } 
    catch(err){
      return err;
    }
  }

  /**
   * Handle the error
   * @param {any} error
   */
   errorHandler(error: any): void {
    throwError(() => error);
  }

  getBulkFilters(body: any): Observable<any[]> {
    return this.apiService.postRequest(`${PORTAL_SERVICE.RESOLVE_SERVICE}${REPORT_API_URL.BULK_REPORT_FILTERS}`, body).pipe(
      catchError(err => {
        this.errorHandler(err);
        return of([]);
      })
    );
  }
  
}
