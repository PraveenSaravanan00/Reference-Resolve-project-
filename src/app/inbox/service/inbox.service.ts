import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Observable } from 'rxjs/internal/Observable';
import { of } from 'rxjs/internal/observable/of';
import { throwError } from 'rxjs/internal/observable/throwError';
import { catchError } from 'rxjs/internal/operators/catchError';

import { ApiService } from 'src/app/core/api.service';
import { INBOX_API_URL, PORTAL_SERVICE } from 'src/app/core/constants/apiUrl.constants';

import * as FileSaver from 'file-saver';
import * as XLSX from 'xlsx';
const EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
const EXCEL_EXTENSION = '.xlsx';

@Injectable({
  providedIn: 'root'
})
export class InboxService {

  constructor(
    private apiService: ApiService
  ) { }

  //  Error Handling  
  errorHandler(error: any) {
    return throwError(() => error);
  }

  
  private caseData = new BehaviorSubject<any>({
    SoNumber: '',
    flowType: '',
    ticketNumber: '',
  });

  setCaseDataInfo(data: any) {
    this.caseData.next(data);
  }

  getCaseDataInfo() {
    return this.caseData.asObservable();
  }
  
  // Inbox Cases
  inboxCases(body: any, type: boolean): Observable<any[]> {
	let url = type ? `${INBOX_API_URL.INBOX_CASES}` : `${INBOX_API_URL.INBOX_NEWCASES}`;
    return this.apiService.postRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${url}`, body).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }
  
  // Inbox Details
  inboxDetails(body: any): Observable<any[]> {
    return this.apiService.postRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${INBOX_API_URL.INBOX_DETAILS}`, body).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }
  
  // User Region
  userRegion(user: string): Observable<any[]> {
    return this.apiService.getRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${INBOX_API_URL.USER_REGION}?userName=${user}`).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }
  
  // Country
  getCountry(region: string): Observable<any[]> {
    return this.apiService.getRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${INBOX_API_URL.COUNTRY}/${region}`).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }
  
  // Save Comments
  saveComments(body: any): Observable<any[]> {
    return this.apiService.postRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${INBOX_API_URL.INBOX_COMMENTS}`, body).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }
  
  // History
  inboxHistory(body: any): Observable<any[]> {
    return this.apiService.postRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${INBOX_API_URL.INBOX_HISTORY}`, body).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }
  
  // upload file
  uploadFile(body: any): Observable<any[]> {
    return this.apiService.uploadPostRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${INBOX_API_URL.UPLOAD_FILE}`, body).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }
  
  // delete file
  deleteFile(body: any): Observable<any[]> {
    return this.apiService.postRequest
      (`${PORTAL_SERVICE.RESOLVE_SERVICE}${INBOX_API_URL.DELETE_FILE}`, body).pipe(
        catchError(err => {
          this.errorHandler(err);
          return of([]);
        })
      );
  }

  public exportAsExcelFile(json: any[], excelFileName: string): void {
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(json);
    const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    //const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
    this.saveAsExcelFile(excelBuffer, excelFileName);
  }

  private saveAsExcelFile(buffer: any, fileName: string): void {
    const data: Blob = new Blob([buffer], {
      type: EXCEL_TYPE
    });
    FileSaver.saveAs(data, fileName + '_export_' + new Date().getTime() + EXCEL_EXTENSION);
  }
  
  getImg(url: string): Observable<any> {
	return this.apiService.getRequestImg(`${url}`, {Accept: "plain/text"}, {}, {responseType: "text" }).pipe(catchError(this.errorHandler));
  }
}